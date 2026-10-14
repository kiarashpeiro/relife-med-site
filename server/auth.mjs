import crypto from 'node:crypto';

const SESSION_MS = 60 * 60 * 1000;
const sessions = new Map();
const attempts = new Map();

export const COOKIE = 'relife_sid';

export function createSession() {
  const id = crypto.randomBytes(32).toString('hex');
  const csrf = crypto.randomBytes(24).toString('hex');
  sessions.set(id, { csrf, expires: Date.now() + SESSION_MS });
  return { id, csrf, maxAge: SESSION_MS };
}

export function destroySession(id) {
  if (id) sessions.delete(id);
}

export function destroyAllSessions() {
  sessions.clear();
}

export function readCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function getSession(req) {
  const id = readCookie(req, COOKIE);
  if (!id) return null;
  const s = sessions.get(id);
  if (!s || s.expires < Date.now()) {
    sessions.delete(id);
    return null;
  }
  s.expires = Date.now() + SESSION_MS;
  return { id, ...s };
}

// Admin-only routes: valid session + CSRF header for state-changing methods
export function requireAdmin(req, res, next) {
  const s = getSession(req);
  if (!s) return res.status(401).json({ error: 'unauthorized' });
  if (req.method !== 'GET' && req.get('x-csrf-token') !== s.csrf) {
    return res.status(403).json({ error: 'csrf' });
  }
  req.session = s;
  next();
}

// Login throttle per IP: lock grows 30s, 60s, 120s ... max 15 min after every 5 failures
export function lockRemaining(ip) {
  const a = attempts.get(ip);
  return a && a.until > Date.now() ? Math.ceil((a.until - Date.now()) / 1000) : 0;
}

export function recordFailure(ip) {
  const a = attempts.get(ip) || { fails: 0, until: 0 };
  a.fails += 1;
  if (a.fails % 5 === 0) {
    a.until = Date.now() + Math.min(900, 30 * 2 ** (a.fails / 5 - 1)) * 1000;
  }
  attempts.set(ip, a);
  return a.fails;
}

export function clearFailures(ip) {
  attempts.delete(ip);
}

// Generic fixed-window limiter for public endpoints
export function rateLimit({ windowMs, max, key = req => req.ip }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, h] of hits) if (h.reset < now) hits.delete(k);
  }, Math.min(windowMs, 10 * 60 * 1000)).unref();
  return (req, res, next) => {
    const now = Date.now();
    const k = key(req);
    const h = hits.get(k);
    if (!h || h.reset < now) {
      hits.set(k, { count: 1, reset: now + windowMs });
      return next();
    }
    if (++h.count > max) {
      res.setHeader('Retry-After', Math.ceil((h.reset - now) / 1000));
      return res.status(429).json({ error: 'too_many_requests' });
    }
    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [id, s] of sessions) if (s.expires < now) sessions.delete(id);
  for (const [ip, a] of attempts) if (a.until < now - 3600_000) attempts.delete(ip);
}, 10 * 60 * 1000).unref();
