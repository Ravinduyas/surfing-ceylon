export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const STATUS = { new: 'New', confirmed: 'Confirmed', paid: 'Paid', cancelled: 'Cancelled' };

export function money(n, cur = 'USD') {
  const sym = { USD: '$', EUR: '€', GBP: '£', LKR: 'Rs ' }[cur];
  const s = Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return sym ? sym + s : s + ' ' + cur;
}

export function addDays(s, n) {
  const d = new Date(s + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function day(s, withYear) {
  if (!s) return '';
  const d = new Date(s + 'T00:00:00Z');
  return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + (withYear ? ' ' + d.getUTCFullYear() : '');
}

export const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
export const guestName = (b) => b.first_name + ' ' + b.last_name;

export function pkgName(cat, id) {
  if (!id) return 'Lessons only';
  const p = cat && cat.packages.find((x) => x.id === id);
  return p ? p.name : id;
}

export function roomName(cat, id) {
  if (!id) return '';
  const r = cat && cat.rooms.find((x) => x.id === id);
  return r ? r.name : id;
}
