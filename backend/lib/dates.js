// Calendar dates as "YYYY-MM-DD" strings, worked out in UTC so time zones never shift a night.
'use strict';

const RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isDate(s) {
  if (typeof s !== 'string' || !RE.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}
function toDate(s) { return new Date(s + 'T00:00:00Z'); }
function fmt(d) { return d.toISOString().slice(0, 10); }
function addDays(s, n) { const d = toDate(s); d.setUTCDate(d.getUTCDate() + n); return fmt(d); }
function diffDays(a, b) { return Math.round((toDate(b) - toDate(a)) / 86400000); }
function month(s) { return Number(s.slice(5, 7)); }

// today in the camp's time zone (Sri Lanka, UTC+5:30)
function today(tz = 'Asia/Colombo') {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

// every night from arrival up to, not including, departure
function nights(arrival, departure) {
  const out = [];
  for (let d = arrival; d < departure; d = addDays(d, 1)) out.push(d);
  return out;
}

module.exports = { isDate, addDays, diffDays, month, today, nights };
