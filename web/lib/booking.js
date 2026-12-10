// Helpers for the booking engine. Dates are plain 'YYYY-MM-DD' strings, handled in UTC.

// Where the booking API lives. Empty means this same site (Next forwards /api to the backend).
export const API = (process.env.NEXT_PUBLIC_SC_API || '').replace(/\/+$/, '');

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export async function api(method, path, data) {
  const res = await fetch(API + path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(json.error || 'Something went wrong.');
    e.status = res.status;
    e.data = json;
    throw e;
  }
  return json;
}

export function money(n, cur = 'USD') {
  const sym = { USD: '$', EUR: '€', GBP: '£', LKR: 'Rs ' }[cur];
  const s = Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return sym ? sym + s : s + ' ' + cur;
}

export function addDays(s, n) {
  const d = new Date(s + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function nightsOf(a, b) {
  const out = [];
  for (let d = a; d < b; d = addDays(d, 1)) out.push(d);
  return out;
}

export function nice(s, opts) {
  return new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', ...opts });
}

export const monthOf = (s) => Number(s.slice(5, 7));
export const two = (n) => (n < 10 ? '0' : '') + n;

// fewest free units of a room over the given nights (nights not fetched yet don't count: the server has the last word)
export function freeIn(avail, room, nights) {
  let min = Infinity;
  for (const n of nights) {
    const a = avail[n];
    if (!a) continue;
    min = Math.min(min, a[room.id] == null ? 0 : a[room.id]);
  }
  return min;
}

export const unitsNeeded = (guests, room) => Math.ceil(guests / room.sleeps);
export const roomFits = (avail, room, nights, guests) => freeIn(avail, room, nights) >= unitsNeeded(guests, room);
