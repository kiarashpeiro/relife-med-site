import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { load, save, hashPassword, verifyPassword, passwordWeakness, audit, describeHash, DATA_DIR } from './db.mjs';
import { sanitizeProduct, sanitizeBrand, IMAGE_HOSTS } from './validate.mjs';
import { mountSeo } from './seo.mjs';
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

// Inquiries (personal data) are deleted automatically after this many days
const RETENTION_DAYS = Number(process.env.INQUIRY_RETENTION_DAYS) || 365;

function purgeOldInquiries() {
  const db = load();
  const cutoff = Date.now() - RETENTION_DAYS * 86400_000;
  const before = db.inquiries.length;
  db.inquiries = db.inquiries.filter(i => !(Date.parse(i.date) < cutoff));
  const removed = before - db.inquiries.length;
  if (removed) {
    save();
    audit('retention_purge', `${removed} inquiries older than ${RETENTION_DAYS} days deleted`);
  }
}
purgeOldInquiries();
setInterval(purgeOldInquiries, 6 * 3600_000).unref();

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
      "style-src 'self'",
      "font-src 'self' data:",
      `img-src 'self' data: ${IMAGE_HOSTS.map(h => `https://${h}`).join(' ')}`,
      "media-src 'self' https:",
      "frame-src 'self' https://www.youtube.com https://www.aparat.com https:",
      "worker-src 'none'",
      "manifest-src 'self'",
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
// Large bodies only for authenticated catalogue/brand saves (they may contain uploaded images)
const smallJson = express.json({ limit: '16kb' });
const largeJson = express.json({ limit: '8mb' });
api.use((req, res, next) =>
  (req.path === '/admin/products' || req.path === '/admin/brand') && getSession(req)
    ? largeJson(req, res, next)
    : smallJson(req, res, next)
);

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

const MAX_INQUIRIES = 5000;
const inquiryLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });
const inquiryGlobalLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 200, key: () => 'global' });
api.post('/inquiries', inquiryLimiter, inquiryGlobalLimiter, (req, res) => {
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
  // Never drop stored inquiries to make room: a flood must not erase real customer requests
  if (db.inquiries.length >= MAX_INQUIRIES) {
    audit('inquiry_rejected', 'Inquiry storage full', { severity: 'high', status: 'BLOCKED', ip: req.ip });
    return res.status(503).json({ error: 'storage_full' });
  }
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
    const lockedFor = lockRemaining(ip);
    audit('auth_failed', lockedFor ? `Failed admin login; IP locked for ${lockedFor}s` : 'Failed admin login', {
      severity: lockedFor ? 'high' : 'medium',
      status: 'BLOCKED',
      ip,
    });
    return res.status(401).json({ error: 'invalid', fails: fails % 5, retryAfter: lockRemaining(ip) });
  }
  clearFailures(ip);
  audit('auth_success', 'Admin logged in', { ip });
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
  audit('password_changed', 'Admin password changed; all other sessions revoked', { severity: 'medium', status: 'RESOLVED', ip: req.ip });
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
  audit('inquiry_deleted', `Inquiry ${req.params.id.slice(0, 60)} deleted`, { ip: req.ip });
  res.json({ ok: true });
});

api.put('/admin/products', requireAdmin, (req, res) => {
  if (!Array.isArray(req.body) || req.body.length > 1000) {
    return res.status(400).json({ error: 'invalid_products' });
  }
  const products = req.body.map(sanitizeProduct);
  if (products.some(p => !p)) return res.status(400).json({ error: 'invalid_products' });
  const db = load();
  db.products = products;
  save();
  res.json({ ok: true, products });
});

api.put('/admin/brand', requireAdmin, (req, res) => {
  const brand = sanitizeBrand(req.body);
  if (!brand) return res.status(400).json({ error: 'invalid_brand' });
  const db = load();
  db.brandConfig = brand;
  save();
  res.json({ ok: true, brandConfig: brand });
});

// Catalogue PDF upload: admins upload a real PDF file from their device.
// Files live in DATA_DIR/catalogs (persistent, survives releases) and are served
// same-origin at /api/catalog-pdf/<name>, so products store only a site-relative URL.
const CATALOG_DIR = path.join(DATA_DIR, 'catalogs');
const CATALOG_NAME_RE = /^catalog-[a-f0-9]{24}\.pdf$/;
const CATALOG_MAX_BYTES = 20 * 1024 * 1024; // keep below nginx client_max_body_size (25m)
const catalogPdfBody = express.raw({ type: 'application/pdf', limit: '20mb' });

api.post('/admin/catalog-pdf', requireAdmin, catalogPdfBody, (req, res) => {
  const buf = req.body;
  if (!Buffer.isBuffer(buf) || buf.length < 5 || buf.length > CATALOG_MAX_BYTES) {
    return res.status(400).json({ error: 'invalid_pdf' });
  }
  // Every real PDF starts with the "%PDF-" signature
  if (buf.subarray(0, 5).toString('latin1') !== '%PDF-') {
    return res.status(400).json({ error: 'invalid_pdf' });
  }
  fs.mkdirSync(CATALOG_DIR, { recursive: true, mode: 0o700 });
  const name = `catalog-${crypto.randomBytes(12).toString('hex')}.pdf`;
  fs.writeFileSync(path.join(CATALOG_DIR, name), buf, { mode: 0o600 });
  audit('catalog_pdf_uploaded', `Catalog PDF uploaded (${Math.ceil(buf.length / 1024)} KB)`, { ip: req.ip });
  res.status(201).json({ ok: true, url: `/api/catalog-pdf/${name}`, size: buf.length });
});

api.get('/catalog-pdf/:name', (req, res) => {
  const name = req.params.name;
  if (!CATALOG_NAME_RE.test(name)) return res.status(404).json({ error: 'not_found' });
  const file = path.join(CATALOG_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'not_found' });
  // Only this site may embed the PDF (iframe preview / catalogue modal)
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  res.sendFile(
    file,
    {
      dotfiles: 'deny',
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline',
        'Cache-Control': 'public, max-age=86400',
      },
    },
    (err) => {
      if (err && !res.headersSent) res.status(404).json({ error: 'not_found' });
    }
  );
});

api.get('/admin/audit-log', requireAdmin, (_req, res) => {
  res.json(load().auditLog.slice(0, 500));
});

// Checks run on the server against the real stored data (not a browser-side simulation)
api.get('/admin/security-status', requireAdmin, (_req, res) => {
  const db = load();
  const hash = describeHash(db.adminPasswordHash);
  res.json({
    passwordStorage: hash,
    passwordIsPlaintext: typeof db.adminPasswordHash === 'string' && !db.adminPasswordHash.startsWith('scrypt$'),
    sessionCookie: { httpOnly: true, secure: IS_PROD, sameSite: 'strict' },
    https: IS_PROD,
    inquiryRetentionDays: RETENTION_DAYS,
    inquiries: db.inquiries.length,
    auditEntries: db.auditLog.length,
  });
});

api.use((_req, res) => res.status(404).json({ error: 'not_found' }));
api.use((err, _req, res, _next) => {
  const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: 'request_failed' });
});

app.use('/api', api);

// index.html is never served raw: every page gets its own title/meta/JSON-LD from seo.mjs
const renderPage = mountSeo(app, STATIC_DIR);
app.use(express.static(STATIC_DIR, { index: false, maxAge: '7d', dotfiles: 'deny' }));
app.get('*', renderPage);

app.listen(PORT, HOST, () => {
  console.log(`Relife server listening on http://${HOST}:${PORT}`);
});
