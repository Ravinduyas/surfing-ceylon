// Admin accounts and sign-in sessions.
// Passwords are hashed with scrypt. The session cookie is HttpOnly and SameSite=Strict,
// and only a SHA-256 of it is stored, so a copy of the database cannot be used to sign in.
'use strict';
const crypto = require('crypto');
const { HttpError, parseCookies } = require('./http');

const COOKIE = 'sc_admin';
const SESSION_DAYS = 14;

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}
function checkPassword(pw, stored) {
  const [, salt, key] = String(stored).split('$');
  if (!salt || !key) return false;
  const got = crypto.scryptSync(String(pw), Buffer.from(salt, 'hex'), 64);
  const want = Buffer.from(key, 'hex');
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}
function validPassword(pw) {
  if (typeof pw !== 'string' || pw.length < 10) throw new HttpError(400, 'Use a password of at least 10 characters.');
  if (pw.length > 200) throw new HttpError(400, 'That password is too long.');
}
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

// First start: make an admin from ADMIN_EMAIL / ADMIN_PASSWORD, or with a random password printed once.
function ensureAdmin(db, env = process.env) {
  if (db.prepare('SELECT COUNT(*) AS n FROM admins').get().n) return null;
  const email = (env.ADMIN_EMAIL || 'admin@surfingceylon.local').toLowerCase();
  const password = env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
  validPassword(password);
  db.prepare('INSERT INTO admins (email, name, pass, created_at) VALUES (?, ?, ?, ?)')
    .run(email, 'Camp admin', hashPassword(password), new Date().toISOString());
  return { email, password, generated: !env.ADMIN_PASSWORD };
}

function login(db, email, password) {
  const a = db.prepare('SELECT * FROM admins WHERE email = ?').get(String(email || '').trim().toLowerCase());
  // run the hash even for an unknown email, so timing does not reveal which emails exist
  const ok = checkPassword(password || '', a ? a.pass : 'scrypt$00$00') && a;
  if (!ok) throw new HttpError(401, 'That email and password do not match.');
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token, admin_id, expires) VALUES (?, ?, ?)').run(sha(token), a.id, Date.now() + SESSION_DAYS * 864e5);
  return { token, admin: { id: a.id, email: a.email, name: a.name } };
}

function cookieFor(token, secure) {
  const parts = [`${COOKIE}=${token}`, 'Path=/api/admin', 'HttpOnly', 'SameSite=Strict', `Max-Age=${token ? SESSION_DAYS * 86400 : 0}`];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function current(db, req) {
  const token = parseCookies(req)[COOKIE];
  if (!token) return null;
  const row = db.prepare(`SELECT a.id, a.email, a.name, s.expires FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token = ?`).get(sha(token));
  if (!row || row.expires < Date.now()) return null;
  return { id: row.id, email: row.email, name: row.name };
}

function logout(db, req) {
  const token = parseCookies(req)[COOKIE];
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(sha(token));
}

module.exports = { COOKIE, hashPassword, checkPassword, validPassword, ensureAdmin, login, cookieFor, current, logout };
