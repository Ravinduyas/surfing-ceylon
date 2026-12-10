// The booking engine: catalogue, availability, prices, and creating and changing bookings.
// The server always works the price out again; it never trusts a total sent by a browser.
'use strict';
const crypto = require('crypto');
const D = require('./dates');
const { tx } = require('./db');
const { HttpError } = require('./http');

const STATUSES = ['new', 'confirmed', 'paid', 'cancelled'];
const HOLDING = ['new', 'confirmed', 'paid'];          // these take up a room
const LEVELS = ['Never surfed', 'A few lessons', 'Catches green waves', 'Surfs regularly'];
const MAX_EXTRA_QTY = 60;

/* ---------- settings and catalogue ---------- */

function settings(db) {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = JSON.parse(r.value);
  return out;
}

function saveSettings(db, patch) {
  const allowed = {
    campName: (v) => str(v, 80, true),
    email: (v) => { if (!isEmail(v)) throw new HttpError(400, 'Enter a valid email address.'); return v.trim(); },
    whatsapp: (v) => str(v, 40),
    currency: (v) => { if (!/^[A-Z]{3}$/.test(v)) throw new HttpError(400, 'Currency is a three-letter code, like USD.'); return v; },
    openMonths: (v) => {
      if (!Array.isArray(v) || !v.length || v.some((m) => !Number.isInteger(m) || m < 1 || m > 12)) throw new HttpError(400, 'Pick at least one open month.');
      return [...new Set(v)].sort((a, b) => a - b);
    },
    leadDays: (v) => int(v, 0, 60, 'Notice'),
    maxGuests: (v) => int(v, 1, 30, 'Guests per booking'),
    bookingsOpen: (v) => Boolean(v)
  };
  const set = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  tx(db, () => {
    for (const [k, v] of Object.entries(patch || {})) {
      if (!allowed[k]) continue;
      set.run(k, JSON.stringify(allowed[k](v)));
    }
  });
  return settings(db);
}

function catalogue(db, { all = false } = {}) {
  const where = all ? '' : 'WHERE active = 1';
  const packages = db.prepare(`SELECT * FROM packages ${where} ORDER BY sort, nights`).all()
    .map((p) => ({ ...p, features: JSON.parse(p.features), active: !!p.active }));
  const rooms = db.prepare(`SELECT * FROM rooms ${where} ORDER BY sort`).all().map((r) => ({ ...r, active: !!r.active }));
  const extras = db.prepare(`SELECT * FROM extras ${where} ORDER BY sort`).all().map((e) => ({ ...e, active: !!e.active }));
  const s = settings(db);
  return {
    packages, rooms, extras,
    settings: {
      campName: s.campName, email: s.email, whatsapp: s.whatsapp, currency: s.currency,
      openMonths: s.openMonths, leadDays: s.leadDays, maxGuests: s.maxGuests, bookingsOpen: s.bookingsOpen,
      today: D.today(), levels: LEVELS
    }
  };
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/;

// Admin saves one catalogue item. Items are switched off, never deleted, so old bookings keep their names.
function saveItem(db, kind, item) {
  if (!item || !SLUG.test(item.id || '')) throw new HttpError(400, 'The code must be lower-case letters, numbers and dashes.');
  const active = item.active === false ? 0 : 1;
  const sort = Number.isInteger(item.sort) ? item.sort : 0;
  if (kind === 'packages') {
    const features = Array.isArray(item.features) ? item.features.map((f) => str(f, 120)).filter(Boolean).slice(0, 20) : [];
    db.prepare(`INSERT INTO packages (id, name, nights, sessions, price, summary, features, sort, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, nights=excluded.nights, sessions=excluded.sessions, price=excluded.price,
      summary=excluded.summary, features=excluded.features, sort=excluded.sort, active=excluded.active`)
      .run(item.id, str(item.name, 60, true), int(item.nights, 1, 60, 'Nights'), int(item.sessions || 0, 0, 100, 'Sessions'),
        money(item.price), str(item.summary, 300), JSON.stringify(features), sort, active);
  } else if (kind === 'rooms') {
    db.prepare(`INSERT INTO rooms (id, name, units, sleeps, supplement, summary, sort, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, units=excluded.units, sleeps=excluded.sleeps, supplement=excluded.supplement,
      summary=excluded.summary, sort=excluded.sort, active=excluded.active`)
      .run(item.id, str(item.name, 60, true), int(item.units, 0, 200, 'How many'), int(item.sleeps, 1, 12, 'Sleeps'),
        money(item.supplement || 0), str(item.summary, 300), sort, active);
  } else if (kind === 'extras') {
    db.prepare(`INSERT INTO extras (id, name, price, unit, sort, active) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, price=excluded.price, unit=excluded.unit, sort=excluded.sort, active=excluded.active`)
      .run(item.id, str(item.name, 80, true), money(item.price), str(item.unit || 'each', 20) || 'each', sort, active);
  } else {
    throw new HttpError(404, 'Unknown catalogue list.');
  }
  return catalogue(db, { all: true });
}

/* ---------- availability ---------- */

// For every night from `from` up to `to`: free units per room type, 0 when closed.
function availability(db, from, to, excludeId = 0) {
  const rooms = db.prepare('SELECT id, units FROM rooms').all();
  const map = {};
  for (const n of D.nights(from, to)) {
    map[n] = {};
    for (const r of rooms) map[n][r.id] = r.units;
  }
  const held = db.prepare(`SELECT room_id, arrival, departure, units FROM bookings
    WHERE room_id IS NOT NULL AND status IN ('new','confirmed','paid') AND arrival < ? AND departure > ? AND id != ?`).all(to, from, excludeId);
  for (const b of held) {
    for (const n of D.nights(b.arrival > from ? b.arrival : from, b.departure < to ? b.departure : to)) {
      if (map[n] && b.room_id in map[n]) map[n][b.room_id] -= b.units;
    }
  }
  const closed = db.prepare('SELECT room_id, start, end FROM closures WHERE start < ? AND end >= ?').all(to, from);
  for (const c of closed) {
    for (const n of D.nights(c.start > from ? c.start : from, D.addDays(c.end, 1) < to ? D.addDays(c.end, 1) : to)) {
      if (!map[n]) continue;
      for (const id of Object.keys(map[n])) if (!c.room_id || c.room_id === id) map[n][id] = 0;
    }
  }
  for (const n of Object.keys(map)) for (const id of Object.keys(map[n])) map[n][id] = Math.max(0, map[n][id]);
  return map;
}

function inSeason(s, from, to) {
  return D.nights(from, to === from ? D.addDays(from, 1) : to).every((n) => s.openMonths.includes(D.month(n)));
}

/* ---------- quote: check a stay and price it ---------- */

// input: { packageId, roomId, arrival, guests, extras: { extraId: qty } }
// asAdmin lifts the season, notice and "bookings open" rules, but never the room count.
function quote(db, input, { asAdmin = false, excludeId = 0 } = {}) {
  const s = settings(db);
  const errors = [];
  const fail = (msg) => { throw new HttpError(422, msg, { errors: [msg] }); };

  if (!asAdmin && !s.bookingsOpen) fail('Online booking is closed at the moment. Message us and we will sort it out by hand.');

  const arrival = input.arrival;
  if (!D.isDate(arrival)) fail('Pick an arrival date.');
  const guests = Number(input.guests);
  const maxGuests = asAdmin ? 30 : s.maxGuests;
  if (!Number.isInteger(guests) || guests < 1 || guests > maxGuests) fail(`Guests must be between 1 and ${maxGuests}. For bigger groups, message us.`);

  const today = D.today();
  if (!asAdmin && D.diffDays(today, arrival) < s.leadDays) fail(`Arrival needs to be at least ${s.leadDays} days from today.`);

  let pkg = null, room = null, nights = 0, departure = arrival, units = 0;
  const lines = [];

  if (input.packageId) {
    pkg = db.prepare('SELECT * FROM packages WHERE id = ?').get(input.packageId);
    if (!pkg || (!pkg.active && !asAdmin)) fail('That package is not available.');
    nights = pkg.nights;
    departure = D.addDays(arrival, nights);
    room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(input.roomId || '');
    if (!room || (!room.active && !asAdmin)) fail('Pick where you would like to sleep.');
    units = Math.ceil(guests / room.sleeps);
    lines.push({ label: `${pkg.name}, ${nights} nights`, detail: `${guests} × ${pkg.price}`, amount: pkg.price * guests });
    if (room.supplement > 0) {
      lines.push({ label: `${room.name} supplement`, detail: `${units} × ${nights} nights × ${room.supplement}`, amount: room.supplement * units * nights });
    }
  }

  if (!asAdmin && !inSeason(s, arrival, departure)) fail('The camp is closed for some of those dates. We are open ' + monthNames(s.openMonths) + '.');

  const extras = [];
  const want = input.extras && typeof input.extras === 'object' ? input.extras : {};
  for (const [id, raw] of Object.entries(want)) {
    const qty = Number(raw);
    if (!qty) continue;
    if (!Number.isInteger(qty) || qty < 0 || qty > MAX_EXTRA_QTY) fail('Extras must be whole numbers.');
    const e = db.prepare('SELECT * FROM extras WHERE id = ?').get(id);
    if (!e || (!e.active && !asAdmin)) fail('One of the extras is no longer offered.');
    extras.push({ id: e.id, name: e.name, unit: e.unit, price: e.price, qty });
    lines.push({ label: e.name, detail: `${qty} × ${e.price}`, amount: e.price * qty });
  }
  if (!pkg && !extras.length) fail('Pick a package, or at least one lesson or extra.');

  if (room) {
    const free = availability(db, arrival, departure, excludeId);
    const short = Object.entries(free).filter(([, r]) => r[room.id] < units).map(([n]) => n);
    if (short.length) {
      throw new HttpError(409, `${room.name} is full on ${short.length === 1 ? short[0] : short[0] + ' and ' + (short.length - 1) + ' more nights'}.`,
        { errors: ['full'], fullNights: short, roomId: room.id });
    }
  } else {
    const closed = db.prepare('SELECT 1 FROM closures WHERE room_id IS NULL AND start <= ? AND end >= ?').get(arrival, arrival);
    if (closed) fail('The camp is closed that day.');
  }

  const total = round(lines.reduce((t, l) => t + l.amount, 0));
  return {
    packageId: pkg ? pkg.id : null, packageName: pkg ? pkg.name : null,
    roomId: room ? room.id : null, roomName: room ? room.name : null,
    arrival, departure, nights, guests, units, extras, lines, total, currency: s.currency, errors
  };
}

/* ---------- create and change ---------- */

function guestFields(input) {
  const g = {
    first_name: str(input.firstName, 80, true, 'First name'),
    last_name: str(input.lastName, 80, true, 'Last name'),
    email: (input.email || '').trim().toLowerCase(),
    phone: str(input.phone, 40),
    country: str(input.country, 60),
    level: LEVELS.includes(input.level) ? input.level : '',
    notes: str(input.notes, 2000)
  };
  if (!isEmail(g.email)) throw new HttpError(422, 'Enter a valid email address.', { errors: ['email'] });
  return g;
}

const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // no 0/O or 1/I/L to misread
function newRef(db) {
  for (;;) {
    const bytes = crypto.randomBytes(6);
    const ref = 'SC-' + Array.from(bytes, (b) => REF_ALPHABET[b % REF_ALPHABET.length]).join('');
    if (!db.prepare('SELECT 1 FROM bookings WHERE ref = ?').get(ref)) return ref;
  }
}

function log(db, bookingId, who, action) {
  db.prepare('INSERT INTO booking_log (booking_id, at, who, action) VALUES (?, ?, ?, ?)').run(bookingId, new Date().toISOString(), who, action);
}

function createBooking(db, input, { asAdmin = false, who = 'guest' } = {}) {
  const guest = guestFields(input);
  return tx(db, () => {
    const q = quote(db, input, { asAdmin });
    const now = new Date().toISOString();
    const ref = newRef(db);
    const status = asAdmin && STATUSES.includes(input.status) ? input.status : 'new';
    const r = db.prepare(`INSERT INTO bookings (ref, status, source, package_id, room_id, arrival, departure, nights, guests, units,
      extras, lines, total, currency, first_name, last_name, email, phone, country, level, notes, admin_note, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      ref, status, asAdmin ? 'admin' : 'website', q.packageId, q.roomId, q.arrival, q.departure, q.nights, q.guests, q.units,
      JSON.stringify(q.extras), JSON.stringify(q.lines), q.total, q.currency,
      guest.first_name, guest.last_name, guest.email, guest.phone, guest.country, guest.level, guest.notes,
      asAdmin ? str(input.adminNote, 2000) : '', now, now);
    const id = Number(r.lastInsertRowid);
    log(db, id, who, asAdmin ? 'Added by hand' : 'Requested on the website');
    return getBooking(db, id);
  });
}

function getBooking(db, id) {
  const b = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  if (!b) throw new HttpError(404, 'Booking not found.');
  return shape(b);
}

function shape(b) {
  return { ...b, extras: JSON.parse(b.extras), lines: JSON.parse(b.lines) };
}

// Admin changes. Stay fields (package, room, dates, guests, extras) are checked and priced again.
function updateBooking(db, id, patch, who) {
  return tx(db, () => {
    const b = getBooking(db, id);
    const changes = [];
    const set = {};

    const stayKeys = ['packageId', 'roomId', 'arrival', 'guests', 'extras'];
    const stayChanged = stayKeys.some((k) => k in patch);
    const reopening = patch.status && HOLDING.includes(patch.status) && b.status === 'cancelled';

    if (stayChanged || reopening) {
      const input = {
        packageId: 'packageId' in patch ? patch.packageId : b.package_id,
        roomId: 'roomId' in patch ? patch.roomId : b.room_id,
        arrival: 'arrival' in patch ? patch.arrival : b.arrival,
        guests: 'guests' in patch ? patch.guests : b.guests,
        extras: 'extras' in patch ? patch.extras : Object.fromEntries(b.extras.map((e) => [e.id, e.qty]))
      };
      const q = quote(db, input, { asAdmin: true, excludeId: b.id });
      if (stayChanged) {
        Object.assign(set, {
          package_id: q.packageId, room_id: q.roomId, arrival: q.arrival, departure: q.departure, nights: q.nights,
          guests: q.guests, units: q.units, extras: JSON.stringify(q.extras), lines: JSON.stringify(q.lines), total: q.total
        });
        changes.push(`Stay changed to ${q.packageName || 'lessons only'}${q.roomName ? ', ' + q.roomName : ''}, ${q.arrival}, ${q.guests} guest${q.guests > 1 ? 's' : ''} (total ${q.total})`);
      }
    }

    if ('status' in patch && patch.status !== b.status) {
      if (!STATUSES.includes(patch.status)) throw new HttpError(400, 'Unknown status.');
      set.status = patch.status;
      changes.push(`Status ${b.status} → ${patch.status}`);
    }
    if ('total' in patch && !stayChanged) {
      set.total = money(patch.total);
      changes.push(`Total set to ${set.total}`);
    }
    if ('paid' in patch) {
      set.paid = money(patch.paid);
      changes.push(`Paid set to ${set.paid}`);
    }
    if ('paymentLink' in patch) {
      const link = str(patch.paymentLink, 500);
      if (link && !/^https:\/\//i.test(link)) throw new HttpError(400, 'The payment link must start with https://');
      set.payment_link = link;
      changes.push(link ? 'Payment link added' : 'Payment link removed');
    }
    if ('adminNote' in patch) { set.admin_note = str(patch.adminNote, 2000); changes.push('Note updated'); }
    const guestMap = { firstName: 'first_name', lastName: 'last_name', email: 'email', phone: 'phone', country: 'country', level: 'level', notes: 'notes' };
    if (Object.keys(guestMap).some((k) => k in patch)) {
      const g = guestFields({
        firstName: b.first_name, lastName: b.last_name, email: b.email, phone: b.phone, country: b.country, level: b.level, notes: b.notes, ...pick(patch, Object.keys(guestMap))
      });
      Object.assign(set, g);
      changes.push('Guest details updated');
    }

    const keys = Object.keys(set);
    if (!keys.length) return b;
    set.updated_at = new Date().toISOString();
    const cols = Object.keys(set);
    db.prepare(`UPDATE bookings SET ${cols.map((c) => c + ' = ?').join(', ')} WHERE id = ?`).run(...cols.map((c) => set[c]), b.id);
    for (const c of changes) log(db, b.id, who, c);
    return getBooking(db, b.id);
  });
}

function listBookings(db, { status, q, from, to, limit = 200 } = {}) {
  const where = [];
  const args = [];
  if (status && STATUSES.includes(status)) { where.push('status = ?'); args.push(status); }
  if (from && D.isDate(from)) { where.push('departure >= ?'); args.push(from); }
  if (to && D.isDate(to)) { where.push('arrival <= ?'); args.push(to); }
  if (q) {
    where.push("(ref LIKE ? OR first_name || ' ' || last_name LIKE ? OR email LIKE ? OR phone LIKE ?)");
    const like = '%' + String(q).slice(0, 80).replace(/[%_]/g, '') + '%';
    args.push(like, like, like, like);
  }
  const sql = `SELECT * FROM bookings ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY
    CASE status WHEN 'new' THEN 0 ELSE 1 END, arrival DESC, id DESC LIMIT ?`;
  return db.prepare(sql).all(...args, Math.min(Number(limit) || 200, 1000)).map(shape);
}

function bookingLog(db, id) {
  return db.prepare('SELECT at, who, action FROM booking_log WHERE booking_id = ? ORDER BY id DESC').all(id);
}

/* ---------- small validators ---------- */

function str(v, max, required = false, label = 'This field') {
  const s = v == null ? '' : String(v).trim();
  if (required && !s) throw new HttpError(422, `${label} is required.`, { errors: [label] });
  if (s.length > max) throw new HttpError(422, `${label} is too long (${max} characters at most).`);
  return s;
}
function int(v, min, max, label) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `${label} must be a whole number from ${min} to ${max}.`);
  return n;
}
function money(v) {
  const n = Number(v);
  if (!isFinite(n) || n < 0 || n > 1e7) throw new HttpError(400, 'Amounts must be a number of 0 or more.');
  return round(n);
}
function round(n) { return Math.round(n * 100) / 100; }
function isEmail(v) { return typeof v === 'string' && v.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function pick(o, keys) { const out = {}; for (const k of keys) if (k in o) out[k] = o[k]; return out; }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function monthNames(list) {
  if (list.length >= 12) return 'all year';
  // show the season as a run that may wrap the new year: November to April
  const set = new Set(list);
  let start = list.find((m) => !set.has(m === 1 ? 12 : m - 1)) || list[0];
  let end = start;
  while (set.has(end === 12 ? 1 : end + 1) && (end === 12 ? 1 : end + 1) !== start) end = end === 12 ? 1 : end + 1;
  return set.size === (((end - start + 12) % 12) + 1) ? `${MONTHS[start - 1]} to ${MONTHS[end - 1]}` : list.map((m) => MONTHS[m - 1]).join(', ');
}

module.exports = {
  STATUSES, HOLDING, LEVELS, settings, saveSettings, catalogue, saveItem, availability, quote,
  createBooking, getBooking, updateBooking, listBookings, bookingLog, isEmail, str
};
