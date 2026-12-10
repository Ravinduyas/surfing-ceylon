// Every API route: the public booking engine and the admin.
'use strict';
const { Router, HttpError, send } = require('./http');
const B = require('./booking');
const A = require('./auth');
const D = require('./dates');

// fixed-window limiter, per client address
function limiter(max, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const h = hits.get(key);
    if (!h || now - h.start > windowMs) { hits.set(key, { start: now, n: 1 }); }
    else if (++h.n > max) throw new HttpError(429, 'Too many tries. Please wait a few minutes.');
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
  };
}

function build(db, { secureCookies = false } = {}) {
  const r = new Router();
  const limitBooking = limiter(8, 60 * 60 * 1000);
  const limitLogin = limiter(10, 15 * 60 * 1000);

  /* ---------- public ---------- */

  r.get('/api/catalogue', (req, res) => send(res, 200, B.catalogue(db)));

  r.get('/api/availability', (req, res, { query }) => {
    const from = query.get('from'), to = query.get('to');
    if (!D.isDate(from) || !D.isDate(to) || to <= from || D.diffDays(from, to) > 400) throw new HttpError(400, 'Ask for a range of up to 400 days.');
    send(res, 200, { from, to, nights: B.availability(db, from, to) });
  });

  r.post('/api/quote', (req, res, { body }) => send(res, 200, B.quote(db, body)));

  r.post('/api/bookings', (req, res, { body, ip }) => {
    if (body.website) throw new HttpError(400, 'Something went wrong. Please try again.');   // honeypot field bots fill in
    limitBooking(ip);
    const b = B.createBooking(db, body);
    send(res, 201, {
      ref: b.ref, status: b.status, arrival: b.arrival, departure: b.departure, nights: b.nights, guests: b.guests,
      packageId: b.package_id, roomId: b.room_id, lines: b.lines, total: b.total, currency: b.currency, email: b.email
    });
  });

  /* ---------- admin ---------- */

  r.post('/api/admin/login', (req, res, { body, ip }) => {
    limitLogin(ip);
    const { token, admin } = A.login(db, body.email, body.password);
    send(res, 200, { admin }, { 'Set-Cookie': A.cookieFor(token, secureCookies) });
  });
  r.post('/api/admin/logout', (req, res) => {
    A.logout(db, req);
    send(res, 200, { ok: true }, { 'Set-Cookie': A.cookieFor('', secureCookies) });
  });
  r.get('/api/admin/me', (req, res, { admin }) => send(res, 200, { admin }));

  r.get('/api/admin/summary', (req, res) => {
    const today = D.today();
    const week = D.addDays(today, 7);
    const count = (sql, ...a) => db.prepare(sql).get(...a).n;
    const byStatus = Object.fromEntries(B.STATUSES.map((s) => [s, count('SELECT COUNT(*) AS n FROM bookings WHERE status = ?', s)]));
    const live = "status IN ('new','confirmed','paid')";
    const inHouse = db.prepare(`SELECT COALESCE(SUM(guests),0) AS n FROM bookings WHERE ${live} AND room_id IS NOT NULL AND arrival <= ? AND departure > ?`).get(today, today).n;
    const arrivals = db.prepare(`SELECT id, ref, first_name, last_name, arrival, departure, guests, room_id, package_id, status FROM bookings
      WHERE ${live} AND arrival >= ? AND arrival <= ? ORDER BY arrival`).all(today, week);
    const departures = count(`SELECT COUNT(*) AS n FROM bookings WHERE ${live} AND room_id IS NOT NULL AND departure = ?`, today);
    const money = db.prepare(`SELECT COALESCE(SUM(total),0) AS booked, COALESCE(SUM(paid),0) AS paid FROM bookings WHERE status IN ('confirmed','paid') AND departure >= ?`).get(today);
    const capacity = db.prepare('SELECT COALESCE(SUM(units * sleeps),0) AS n FROM rooms WHERE active = 1').get().n;
    send(res, 200, { today, byStatus, inHouse, capacity, arrivals, departures, upcoming: money, currency: B.settings(db).currency });
  });

  r.get('/api/admin/bookings', (req, res, { query }) => {
    send(res, 200, { bookings: B.listBookings(db, Object.fromEntries(query)) });
  });
  r.get('/api/admin/bookings.csv', (req, res, { query }) => {
    const rows = B.listBookings(db, { ...Object.fromEntries(query), limit: 1000 });
    const cols = ['ref', 'status', 'source', 'first_name', 'last_name', 'email', 'phone', 'country', 'level', 'package_id', 'room_id',
      'arrival', 'departure', 'nights', 'guests', 'total', 'paid', 'currency', 'notes', 'admin_note', 'created_at'];
    // quote every cell, and defuse cells a spreadsheet would run as a formula
    const cell = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const csv = [cols.join(','), ...rows.map((b) => cols.map((c) => cell(b[c])).join(','))].join('\r\n');
    send(res, 200, '﻿' + csv, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="bookings-${D.today()}.csv"` });
  });
  r.post('/api/admin/bookings', (req, res, { body, admin }) => {
    send(res, 201, B.createBooking(db, body, { asAdmin: true, who: admin.name || admin.email }));
  });
  r.get('/api/admin/bookings/:id', (req, res, { params }) => {
    const id = Number(params.id);
    send(res, 200, { booking: B.getBooking(db, id), log: B.bookingLog(db, id) });
  });
  r.patch('/api/admin/bookings/:id', (req, res, { params, body, admin }) => {
    const id = Number(params.id);
    const booking = B.updateBooking(db, id, body, admin.name || admin.email);
    send(res, 200, { booking, log: B.bookingLog(db, id) });
  });
  r.post('/api/admin/quote', (req, res, { body }) => send(res, 200, B.quote(db, body, { asAdmin: true, excludeId: Number(body.excludeId) || 0 })));

  r.get('/api/admin/occupancy', (req, res, { query }) => {
    const from = D.isDate(query.get('from')) ? query.get('from') : D.today();
    const days = Math.min(Math.max(Number(query.get('days')) || 28, 1), 62);
    const to = D.addDays(from, days);
    const rooms = db.prepare('SELECT id, name, units, sleeps, active FROM rooms ORDER BY sort').all();
    const free = B.availability(db, from, to);
    const bookings = db.prepare(`SELECT id, ref, status, first_name, last_name, room_id, arrival, departure, guests, units FROM bookings
      WHERE status IN ('new','confirmed','paid') AND room_id IS NOT NULL AND arrival < ? AND departure > ? ORDER BY arrival`).all(to, from);
    const closures = db.prepare('SELECT * FROM closures WHERE start < ? AND end >= ? ORDER BY start').all(to, from);
    send(res, 200, { from, to, rooms, free, bookings, closures });
  });

  r.get('/api/admin/catalogue', (req, res) => send(res, 200, B.catalogue(db, { all: true })));
  r.put('/api/admin/catalogue/:kind', (req, res, { params, body }) => send(res, 200, B.saveItem(db, params.kind, body)));

  r.get('/api/admin/settings', (req, res) => send(res, 200, B.settings(db)));
  r.put('/api/admin/settings', (req, res, { body }) => send(res, 200, B.saveSettings(db, body)));

  r.get('/api/admin/closures', (req, res) => send(res, 200, { closures: db.prepare('SELECT * FROM closures ORDER BY start DESC').all() }));
  r.post('/api/admin/closures', (req, res, { body }) => {
    if (!D.isDate(body.start) || !D.isDate(body.end) || body.end < body.start) throw new HttpError(400, 'Pick a first and last night, in that order.');
    const roomId = body.roomId || null;
    if (roomId && !db.prepare('SELECT 1 FROM rooms WHERE id = ?').get(roomId)) throw new HttpError(400, 'Unknown room.');
    db.prepare('INSERT INTO closures (room_id, start, end, reason) VALUES (?, ?, ?, ?)').run(roomId, body.start, body.end, B.str(body.reason, 200));
    send(res, 201, { closures: db.prepare('SELECT * FROM closures ORDER BY start DESC').all() });
  });
  r.delete('/api/admin/closures/:id', (req, res, { params }) => {
    db.prepare('DELETE FROM closures WHERE id = ?').run(Number(params.id));
    send(res, 200, { closures: db.prepare('SELECT * FROM closures ORDER BY start DESC').all() });
  });

  r.get('/api/admin/users', (req, res) => send(res, 200, { users: db.prepare('SELECT id, email, name, created_at FROM admins ORDER BY id').all() }));
  r.post('/api/admin/users', (req, res, { body }) => {
    const email = String(body.email || '').trim().toLowerCase();
    if (!B.isEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
    A.validPassword(body.password);
    if (db.prepare('SELECT 1 FROM admins WHERE email = ?').get(email)) throw new HttpError(409, 'There is already an admin with that email.');
    db.prepare('INSERT INTO admins (email, name, pass, created_at) VALUES (?, ?, ?, ?)')
      .run(email, B.str(body.name, 60, true, 'Name'), A.hashPassword(body.password), new Date().toISOString());
    send(res, 201, { users: db.prepare('SELECT id, email, name, created_at FROM admins ORDER BY id').all() });
  });
  r.delete('/api/admin/users/:id', (req, res, { params, admin }) => {
    const id = Number(params.id);
    if (id === admin.id) throw new HttpError(400, 'You cannot remove yourself.');
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(id);
    db.prepare('DELETE FROM admins WHERE id = ?').run(id);
    send(res, 200, { users: db.prepare('SELECT id, email, name, created_at FROM admins ORDER BY id').all() });
  });
  r.put('/api/admin/password', (req, res, { body, admin }) => {
    const row = db.prepare('SELECT pass FROM admins WHERE id = ?').get(admin.id);
    if (!A.checkPassword(body.current || '', row.pass)) throw new HttpError(400, 'Your current password is not right.');
    A.validPassword(body.next);
    db.prepare('UPDATE admins SET pass = ? WHERE id = ?').run(A.hashPassword(body.next), admin.id);
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(admin.id);   // sign out everywhere, then sign this browser back in
    const { token } = A.login(db, admin.email, body.next);
    send(res, 200, { ok: true }, { 'Set-Cookie': A.cookieFor(token, secureCookies) });
  });

  return r;
}

module.exports = { build };
