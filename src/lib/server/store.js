// The whole database is one JSON document.
// On your computer it is the file data/db.json, created from the seed on first run. Reads come from memory and every
// change is written back at once (through a temp file, so a crash never corrupts it).
// On Vercel there is no lasting disk, so when Upstash Redis is connected (KV_REST_API_URL and KV_REST_API_TOKEN, or the
// UPSTASH_REDIS_REST_ names) the same document lives in Redis: each request loads it, works on it in memory exactly as
// locally, and writes it back once at the end if anything changed (see withDb, called from hooks.server.js).
import fs from 'node:fs';
import path from 'node:path';
import { AsyncLocalStorage } from 'node:async_hooks';
import { buildSeed } from './seed.js';

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'openbook:db';
export const usesRedis = Boolean(REDIS_URL && REDIS_TOKEN);
const request = new AsyncLocalStorage();

async function redis(command) {
  const res = await fetch(REDIS_URL, { method: 'POST', headers: { Authorization: `Bearer ${REDIS_TOKEN}` }, body: JSON.stringify(command) });
  const out = await res.json();
  if (out.error) throw new Error(`Redis: ${out.error}`);
  return out.result;
}

// Runs one request against the Redis copy of the database. Without Redis it simply runs the request.
export async function withDb(fn) {
  if (!usesRedis) return fn();
  const raw = await redis(['GET', KEY]);
  const state = { data: raw ? JSON.parse(raw) : buildSeed() };
  const result = await request.run(state, fn);
  const next = JSON.stringify(state.data);
  if (next !== raw) await redis(['SET', KEY, next]);
  return result;
}

// Vercel only lets functions write under /tmp, so without Redis the file goes there (and is lost when the function sleeps)
const DIR = process.env.VERCEL ? '/tmp/openbook' : path.resolve('data');
export const DB_FILE = path.join(DIR, 'db.json');

let db = null;

function save(data) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(`${DB_FILE}.tmp`, JSON.stringify(data, null, 2));
  fs.renameSync(`${DB_FILE}.tmp`, DB_FILE);
}

export function getDb() {
  const current = request.getStore();
  if (current) return current.data;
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
  if (!request.getStore()) save(data);
  return result;
}

// Restore the seed. Signed in sessions survive, but accounts created during the demo are removed.
export function resetDb() {
  const current = request.getStore();
  const sessions = (current ? current.data : db)?.sessions || {};
  const fresh = buildSeed();
  fresh.sessions = Object.fromEntries(Object.entries(sessions).filter(([, s]) => fresh.users.some(u => u.id === s.userId)));
  if (current) current.data = fresh;
  else { db = fresh; save(db); }
}

export const newId = prefix => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
