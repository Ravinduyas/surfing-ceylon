// SQLite through Node's built-in driver: one file, no install step.
'use strict';
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nights INTEGER NOT NULL,
  sessions INTEGER NOT NULL DEFAULT 0,
  price REAL NOT NULL,                 -- per person, shared room
  summary TEXT NOT NULL DEFAULT '',
  features TEXT NOT NULL DEFAULT '[]', -- JSON list of lines
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

-- A room type. "units" is how many of it the camp has; "sleeps" how many guests one unit takes.
-- Shared room: units = beds, sleeps = 1. Private double: units = rooms, sleeps = 2.
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  units INTEGER NOT NULL,
  sleeps INTEGER NOT NULL,
  supplement REAL NOT NULL DEFAULT 0,  -- added per unit per night, on top of the package
  summary TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS extras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  unit TEXT NOT NULL DEFAULT 'each',
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

-- Dates the camp (room_id NULL) or one room type cannot be booked: maintenance, private groups.
CREATE TABLE IF NOT EXISTS closures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id TEXT,
  start TEXT NOT NULL,
  end TEXT NOT NULL,                   -- last closed night, inclusive
  reason TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'new',  -- new, confirmed, paid, cancelled
  source TEXT NOT NULL DEFAULT 'website',
  package_id TEXT,
  room_id TEXT,
  arrival TEXT NOT NULL,
  departure TEXT NOT NULL,
  nights INTEGER NOT NULL,
  guests INTEGER NOT NULL,
  units INTEGER NOT NULL DEFAULT 0,
  extras TEXT NOT NULL DEFAULT '[]',   -- JSON [{id, name, unit, price, qty}]
  lines TEXT NOT NULL DEFAULT '[]',    -- JSON price breakdown, kept as quoted
  total REAL NOT NULL,
  paid REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  admin_note TEXT NOT NULL DEFAULT '',
  payment_link TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS bookings_dates ON bookings (arrival, departure);
CREATE INDEX IF NOT EXISTS bookings_status ON bookings (status);

CREATE TABLE IF NOT EXISTS booking_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id INTEGER NOT NULL REFERENCES bookings(id),
  at TEXT NOT NULL,
  who TEXT NOT NULL,
  action TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  pass TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,               -- sha256 of the cookie value
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
`;

// Starting catalogue, taken from the website's Packages and Camp pages.
// Room supplements are placeholders: set the real figures in the admin.
const SEED = {
  settings: {
    campName: 'Surfing Ceylon',
    email: 'hello@surfingceylon.example',
    whatsapp: '+94 00 000 0000',
    currency: 'USD',
    openMonths: [11, 12, 1, 2, 3, 4],
    leadDays: 2,
    maxGuests: 6,
    bookingsOpen: true
  },
  packages: [
    { id: 'dip', name: 'The Dip', nights: 3, sessions: 4, price: 290, summary: 'Three nights and four coached sessions.',
      features: ['Shared room', 'Breakfast daily', 'Four coached surf sessions', 'One video review', 'Board and rash vest'] },
    { id: 'week', name: 'The Full Week', nights: 7, sessions: 10, price: 590, summary: 'Seven nights and ten coached sessions. The one most people pick.',
      features: ['Shared or private room', 'Breakfast and dinner daily', 'Ten coached surf sessions', 'Video review five days a week', 'Reef trip to Midigama', 'Airport pick-up from Colombo'] },
    { id: 'salty', name: 'Stay Salty', nights: 14, sessions: 20, price: 1050, summary: 'Two weeks, twenty sessions, and the trips further down the coast.',
      features: ['Everything in the full week, twice', 'Two reef trips', 'Day trip to Hiriketiya', 'A whale-watching morning', 'Yoga three evenings a week'] }
  ],
  rooms: [
    { id: 'shared', name: 'Shared Room', units: 8, sleeps: 1, supplement: 0, summary: 'A bed in a four-bed room, shared bathroom.' },
    { id: 'double', name: 'Private Double', units: 2, sleeps: 2, supplement: 20, summary: 'One or two guests, own bathroom, air conditioning.' },
    { id: 'cabana', name: 'Garden Cabana', units: 1, sleeps: 2, supplement: 35, summary: 'Two guests, set apart from the house, outdoor shower.' }
  ],
  extras: [
    { id: 'lesson', name: 'Single surf lesson, 90 minutes', price: 25, unit: 'lesson' },
    { id: 'board', name: 'Board hire', price: 8, unit: 'day' },
    { id: 'private', name: 'Private coaching session', price: 45, unit: 'session' },
    { id: 'yoga', name: 'Yoga class', price: 8, unit: 'class' },
    { id: 'whales', name: 'Whale-watching morning from Mirissa', price: 40, unit: 'person' },
    { id: 'transfer', name: 'Airport transfer', price: 70, unit: 'each way' }
  ]
};

function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;');
  db.exec(SCHEMA);
  seed(db);
  return db;
}

function seed(db) {
  const has = db.prepare('SELECT COUNT(*) AS n FROM settings').get().n;
  if (has) return;
  tx(db, () => {
    const setS = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(SEED.settings)) setS.run(k, JSON.stringify(v));
    const p = db.prepare('INSERT INTO packages (id, name, nights, sessions, price, summary, features, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    SEED.packages.forEach((x, i) => p.run(x.id, x.name, x.nights, x.sessions, x.price, x.summary, JSON.stringify(x.features), i));
    const r = db.prepare('INSERT INTO rooms (id, name, units, sleeps, supplement, summary, sort) VALUES (?, ?, ?, ?, ?, ?, ?)');
    SEED.rooms.forEach((x, i) => r.run(x.id, x.name, x.units, x.sleeps, x.supplement, x.summary, i));
    const e = db.prepare('INSERT INTO extras (id, name, price, unit, sort) VALUES (?, ?, ?, ?, ?)');
    SEED.extras.forEach((x, i) => e.run(x.id, x.name, x.price, x.unit, i));
  });
}

// run fn inside one transaction; IMMEDIATE takes the write lock up front so two
// bookings for the last bed cannot both pass the availability check
function tx(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { open, tx, SEED };
