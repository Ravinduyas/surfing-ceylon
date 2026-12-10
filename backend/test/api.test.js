// End-to-end checks of the API against a throwaway in-memory database: `npm test`.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { createServer } = require('../server');
const D = require('../lib/dates');

let base, server, db;
test.before(async () => {
  ({ server, db } = createServer({ dbFile: ':memory:', quiet: true, env: { ADMIN_EMAIL: 'boss@test.local', ADMIN_PASSWORD: 'longpassword1' } }));
  await new Promise((r) => server.listen(0, r));
  base = 'http://127.0.0.1:' + server.address().port;
  // open every month so the tests do not depend on today's date
  db.prepare("UPDATE settings SET value = ? WHERE key = 'openMonths'").run(JSON.stringify([1,2,3,4,5,6,7,8,9,10,11,12]));
});
test.after(() => server.close());

async function call(method, path, body, headers = {}) {
  const res = await fetch(base + path, {
    method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
}

const arrival = D.addDays(D.today(), 30);
const guest = { firstName: 'Ana', lastName: 'Silva', email: 'ana@example.com', phone: '+1 555', level: 'A few lessons' };

test('catalogue lists the seeded packages', async () => {
  const r = await call('GET', '/api/catalogue');
  assert.equal(r.status, 200);
  assert.deepEqual(r.data.packages.map((p) => p.id), ['dip', 'week', 'salty']);
});

test('quote prices package, room supplement and extras on the server', async () => {
  const r = await call('POST', '/api/quote', { packageId: 'week', roomId: 'double', arrival, guests: 2, extras: { transfer: 2, total: 1 } });
  // 2 × 590 + 1 room × 7 nights × 20 + 2 × 70; the unknown "total" extra is refused
  assert.equal(r.status, 422);
  const ok = await call('POST', '/api/quote', { packageId: 'week', roomId: 'double', arrival, guests: 2, extras: { transfer: 2 } });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.total, 2 * 590 + 7 * 20 + 2 * 70);
  assert.equal(ok.data.departure, D.addDays(arrival, 7));
});

test('a booking takes the room, and a full room is refused', async () => {
  const a = await call('POST', '/api/bookings', { packageId: 'dip', roomId: 'cabana', arrival, guests: 2, ...guest });
  assert.equal(a.status, 201);
  assert.match(a.data.ref, /^SC-[A-Z2-9]{6}$/);
  const b = await call('POST', '/api/bookings', { packageId: 'week', roomId: 'cabana', arrival: D.addDays(arrival, -2), guests: 1, ...guest });
  assert.equal(b.status, 409);
  // the night after the dip ends is free again
  const c = await call('POST', '/api/quote', { packageId: 'dip', roomId: 'cabana', arrival: D.addDays(arrival, 3), guests: 2 });
  assert.equal(c.status, 200);
});

test('bad input is refused', async () => {
  assert.equal((await call('POST', '/api/bookings', { packageId: 'dip', roomId: 'shared', arrival, guests: 1, ...guest, email: 'nope' })).status, 422);
  assert.equal((await call('POST', '/api/bookings', { packageId: 'dip', roomId: 'shared', arrival: D.today(), guests: 1, ...guest })).status, 422);
  assert.equal((await call('POST', '/api/bookings', { packageId: 'dip', roomId: 'shared', arrival, guests: 99, ...guest })).status, 422);
  assert.equal((await call('POST', '/api/quote', { arrival, guests: 1 })).status, 422);
});

test('admin needs a session and the admin header', async () => {
  assert.equal((await call('GET', '/api/admin/bookings')).status, 401);
  const bad = await call('POST', '/api/admin/login', { email: 'boss@test.local', password: 'wrong' }, { 'X-SC-Admin': '1' });
  assert.equal(bad.status, 401);
  const noHeader = await call('POST', '/api/admin/login', { email: 'boss@test.local', password: 'longpassword1' });
  assert.equal(noHeader.status, 403);
});

test('admin can sign in, list, confirm and move a booking', async () => {
  const login = await call('POST', '/api/admin/login', { email: 'boss@test.local', password: 'longpassword1' }, { 'X-SC-Admin': '1' });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const h = { Cookie: cookie, 'X-SC-Admin': '1' };

  const list = await call('GET', '/api/admin/bookings', null, h);
  assert.equal(list.status, 200);
  const b = list.data.bookings.find((x) => x.room_id === 'cabana');
  assert.ok(b);

  const conf = await call('PATCH', '/api/admin/bookings/' + b.id, { status: 'confirmed', paymentLink: 'https://pay.example/x' }, h);
  assert.equal(conf.status, 200);
  assert.equal(conf.data.booking.status, 'confirmed');
  assert.ok(conf.data.log.length >= 2);

  // moving it to a shared room for 3 guests re-prices it
  const move = await call('PATCH', '/api/admin/bookings/' + b.id, { roomId: 'shared', guests: 3 }, h);
  assert.equal(move.status, 200);
  assert.equal(move.data.booking.total, 3 * 290);

  const occ = await call('GET', '/api/admin/occupancy?from=' + arrival + '&days=7', null, h);
  assert.equal(occ.data.free[arrival].shared, 8 - 3);
  assert.equal(occ.data.free[arrival].cabana, 1);

  const csv = await call('GET', '/api/admin/bookings.csv', null, h);
  assert.equal(csv.status, 200);
  assert.match(csv.data, /SC-/);
});

test('a closure blocks the dates', async () => {
  const login = await call('POST', '/api/admin/login', { email: 'boss@test.local', password: 'longpassword1' }, { 'X-SC-Admin': '1' });
  const h = { Cookie: login.headers.get('set-cookie').split(';')[0], 'X-SC-Admin': '1' };
  const start = D.addDays(arrival, 60);
  assert.equal((await call('POST', '/api/admin/closures', { start, end: D.addDays(start, 1), reason: 'Painting' }, h)).status, 201);
  assert.equal((await call('POST', '/api/quote', { packageId: 'dip', roomId: 'shared', arrival: D.addDays(start, -1), guests: 1 })).status, 409);
});
