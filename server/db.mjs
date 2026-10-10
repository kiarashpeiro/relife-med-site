import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DATA_DIR = process.env.DATA_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const EMPTY = { adminPasswordHash: null, products: null, brandConfig: null, inquiries: [] };

let cache = null;

export function load() {
  if (cache) return cache;
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  try {
    cache = { ...EMPTY, ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
  } catch {
    cache = { ...EMPTY };
  }
  return cache;
}

// Atomic write: temp file + rename so a crash never leaves a half-written database
export function save() {
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cache), { mode: 0o600 });
  fs.renameSync(tmp, DB_FILE);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [kind, saltHex, hashHex] = stored.split('$');
  if (kind !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(expected, actual);
}

export function passwordWeakness(password) {
  if (typeof password !== 'string' || password.length < 10) return 'کلمه عبور باید حداقل ۱۰ کاراکتر باشد.';
  if (password.length > 128) return 'کلمه عبور بیش از حد طولانی است.';
  if (!/[a-zA-Z\u0600-\u06FF]/.test(password) || !/[0-9]/.test(password)) {
    return 'کلمه عبور باید ترکیبی از حروف و اعداد باشد.';
  }
  return null;
}
