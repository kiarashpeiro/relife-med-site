import express from 'express';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { load, save, hashPassword, verifyPassword, passwordWeakness } from './db.mjs';
import {
  COOKIE,
  createSession,
  destroySession,
  destroyAllSessions,
  getSession,
  requireAdmin,
  lockRemaining,
  recordFailure,
  clearFailures,
  rateLimit,
} from './auth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '127.0.0.1';
const STATIC_DIR = process.env.STATIC_DIR || path.join(__dirname, '..', 'dist');
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      "media-src 'self' https:",
      "frame-src https://www.aparat.com https://www.youtube.com https://www.youtube-nocookie.com",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; ')
  );
  if (IS_PROD) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

const api = express.Router();
api.use(express.json({ limit: '5mb' }));

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function setSessionCookie(res, id, maxAge) {
  res.cookie(COOKIE, id, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    path: '/api',
    maxAge,
  });
}

// ---------- Public ----------
api.get('/health', (_req, res) => res.json({ ok: true }));

api.get('/site', (_req, res) => {
  const db = load();
  res.json({ products: db.products, brandConfig: db.brandConfig });
});

const inquiryLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });
api.post('/inquiries', inquiryLimiter, (req, res) => {
  const b = req.body || {};
  const fullName = str(b.fullName, 100);
  const phone = str(b.phone, 20);
  const email = str(b.email, 120);
  const message = str(b.message, 2000);
  if (!fullName || !/^[0-9+\-\s()]{7,20}$/.test(phone)) {
    return res.status(400).json({ error: 'invalid_input' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'invalid_email' });
  }
  const db = load();
  if (db.inquiries.length >= 5000) db.inquiries.length = 4999;
  const trackingCode = `RLM-${crypto.randomInt(100000, 1000000)}`;
  const qty = Number(b.quantity);
  db.inquiries.unshift({
    id: `inq-${crypto.randomUUID()}`,
    trackingCode,
    fullName,
    organization: str(b.organization, 150),
    phone,
    email,
    subject: str(b.subject, 200),
    message,
    productCode: str(b.productCode, 40),
    productTitle: str(b.productTitle, 200),
    quantity: Number.isFinite(qty) ? Math.min(Math.max(1, Math.floor(qty)), 100000) : 1,
    date: new Date().toISOString(),
    status: 'new',
    type: b.type === 'contact' ? 'contact' : 'inquiry',
  });
  save();
  res.status(201).json({ trackingCode });
});

// ---------- Auth ----------
api.get('/admin/session', (req, res) => {
  const s = getSession(req);
  const db = load();
  res.json({ authenticated: !!s, csrf: s?.csrf || null, needsSetup: !db.adminPasswordHash });
});

api.post('/admin/login', (req, res) => {
  const ip = req.ip;
  const locked = lockRemaining(ip);
  if (locked) return res.status(429).json({ error: 'locked', retryAfter: locked });

  const password = str(req.body?.password, 128);
  const db = load();
  if (!db.adminPasswordHash) {
    return res.status(409).json({ error: 'not_configured' });
  }
  if (!verifyPassword(password, db.adminPasswordHash)) {
    const fails = recordFailure(ip);
    return res.status(401).json({ error: 'invalid', fails: fails % 5, retryAfter: lockRemaining(ip) });
  }
  clearFailures(ip);
  const s = createSession();
  setSessionCookie(res, s.id, s.maxAge);
  res.json({ ok: true, csrf: s.csrf });
});

api.post('/admin/logout', (req, res) => {
  const s = getSession(req);
  if (s) destroySession(s.id);
  res.clearCookie(COOKIE, { path: '/api' });
  res.json({ ok: true });
});

// ---------- Admin ----------
api.post('/admin/password', requireAdmin, (req, res) => {
  const oldPassword = str(req.body?.oldPassword, 128);
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const db = load();
  if (!verifyPassword(oldPassword, db.adminPasswordHash)) {
    return res.status(400).json({ error: 'wrong_password' });
  }
  const weakness = passwordWeakness(newPassword);
  if (weakness) return res.status(400).json({ error: 'weak', message: weakness });
  db.adminPasswordHash = hashPassword(newPassword);
  save();
  destroyAllSessions();
  const s = createSession();
  setSessionCookie(res, s.id, s.maxAge);
  res.json({ ok: true, csrf: s.csrf });
});

api.get('/admin/inquiries', requireAdmin, (_req, res) => {
  res.json(load().inquiries);
});

const STATUSES = new Set(['new', 'in_progress', 'quoted', 'completed']);
api.patch('/admin/inquiries/:id', requireAdmin, (req, res) => {
  const db = load();
  const inq = db.inquiries.find(i => i.id === req.params.id);
  if (!inq) return res.status(404).json({ error: 'not_found' });
  if (!STATUSES.has(req.body?.status)) return res.status(400).json({ error: 'invalid_status' });
  inq.status = req.body.status;
  save();
  res.json(inq);
});

api.delete('/admin/inquiries/:id', requireAdmin, (req, res) => {
  const db = load();
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter(i => i.id !== req.params.id);
  if (db.inquiries.length === before) return res.status(404).json({ error: 'not_found' });
  save();
  res.json({ ok: true });
});

const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

api.put('/admin/products', requireAdmin, (req, res) => {
  const products = req.body;
  if (!Array.isArray(products) || products.length > 1000 || !products.every(isPlainObject)) {
    return res.status(400).json({ error: 'invalid_products' });
  }
  const db = load();
  db.products = products;
  save();
  res.json({ ok: true });
});

api.put('/admin/brand', requireAdmin, (req, res) => {
  if (!isPlainObject(req.body)) return res.status(400).json({ error: 'invalid_brand' });
  const db = load();
  db.brandConfig = req.body;
  save();
  res.json({ ok: true });
});

api.use((_req, res) => res.status(404).json({ error: 'not_found' }));
api.use((err, _req, res, _next) => {
  const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: 'request_failed' });
});

app.use('/api', api);

app.use(express.static(STATIC_DIR, { index: false, maxAge: '7d', dotfiles: 'deny' }));
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(STATIC_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Relife server listening on http://${HOST}:${PORT}`);
});
