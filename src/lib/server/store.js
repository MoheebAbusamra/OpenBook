// The whole database is one JSON file: data/db.json. It is created from the seed on first run.
// Reads come from memory, every change is written back at once (through a temp file, so a crash never corrupts it).
import fs from 'node:fs';
import path from 'node:path';
import { buildSeed } from './seed.js';

const DIR = path.resolve('data');
export const DB_FILE = path.join(DIR, 'db.json');

let db = null;

function save(data) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(`${DB_FILE}.tmp`, JSON.stringify(data, null, 2));
  fs.renameSync(`${DB_FILE}.tmp`, DB_FILE);
}

export function getDb() {
  if (db) return db;
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return db;
    } catch {
      console.warn('data/db.json could not be read, starting again from the seed');
    }
  }
  db = buildSeed();
  save(db);
  return db;
}

export function mutate(fn) {
  const data = getDb();
  const result = fn(data);
  save(data);
  return result;
}

// Restore the seed. Signed in sessions survive, but accounts created during the demo are removed.
export function resetDb() {
  const sessions = db?.sessions || {};
  db = buildSeed();
  db.sessions = Object.fromEntries(Object.entries(sessions).filter(([, s]) => db.users.some(u => u.id === s.userId)));
  save(db);
}

export const newId = prefix => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
