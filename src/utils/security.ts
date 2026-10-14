import { SecurityAuditSummary } from '../types';

// Web Crypto SHA-256 implementation
export async function sha256(message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback simple bitwise hash if subtle is unavailable in obscure environment
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(32, '0');
}

const PASSWORD_SALT = 'relife_med_sec_salt_v3_9824';

async function legacyHash(password: string): Promise<string> {
  return await sha256(`${PASSWORD_SALT}::${password}::${PASSWORD_SALT}`);
}

const PBKDF2_ITERATIONS = 310_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

// Returns "pbkdf2$<iterations>$<saltHex>$<hashHex>" using a random per-password salt
export async function hashAdminPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${hash}`;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyAdminPassword(password: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split('$');
  if (parts.length === 4 && parts[0] === 'pbkdf2') {
    const iterations = Number(parts[1]);
    if (!Number.isInteger(iterations) || iterations < 1000 || !/^[0-9a-f]+$/.test(parts[2])) return false;
    const hash = await pbkdf2(password, fromHex(parts[2]), iterations);
    return constantTimeEqual(hash, parts[3]);
  }
  return constantTimeEqual(await legacyHash(password), stored);
}

export function isLegacyPasswordHash(stored: string): boolean {
  return !!stored && !stored.startsWith('pbkdf2$');
}

export function validatePasswordStrength(password: string): string | null {
  if (!password || password.length < 10) return 'کلمه عبور باید حداقل ۱۰ کاراکتر باشد.';
  if (password.length > 128) return 'کلمه عبور بیش از حد طولانی است.';
  if (!/[a-zA-Z\u0600-\u06FF]/.test(password) || !/[0-9]/.test(password)) {
    return 'کلمه عبور باید ترکیبی از حروف و اعداد باشد.';
  }
  if (/^(admin|password|123456|qwerty)/i.test(password)) return 'این کلمه عبور بسیار رایج است.';
  return null;
}

// XSS Sanitizer for plain texts
export function sanitizeText(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Safe URL validator for images, banners, and external links
export function sanitizeUrl(url: string, fallback: string = ''): string {
  if (!url) return fallback;
  // Browsers strip control characters and whitespace inside schemes ("java\nscript:"),
  // so normalize before checking and use an allowlist instead of a blocklist.
  const trimmed = url.trim();
  if (trimmed.length > 2_000_000) return fallback;
  const normalized = trimmed.replace(/[\u0000-\u0020\u007f-\u009f]/g, '').toLowerCase();

  if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(normalized)) {
    return trimmed;
  }
  if (normalized.startsWith('//')) {
    return fallback;
  }
  if (normalized.startsWith('/') || normalized.startsWith('./') || normalized.startsWith('../')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // not an absolute URL
  }
  console.warn('[SECURITY WARNING] Blocked URL:', trimmed.slice(0, 80));
  return fallback;
}

// Stricter variant for links (videos, PDFs): only absolute http(s) or site-relative paths
export function sanitizeLinkUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const safe = sanitizeUrl(url, '');
  if (!safe || safe.toLowerCase().startsWith('data:')) return undefined;
  return safe;
}

export function clampText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, max);
}

// Automated security checks (not a substitute for an independent penetration test)
export interface PentestTestResult {
  name: string;
  nameFa: string;
  category: string;
  passed: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  /** 'server' = verified against the live backend; 'local' = only exercises code in this browser */
  scope: 'server' | 'local';
  details: string;
  remediationFa: string;
}

export async function runComprehensivePenetrationTest(): Promise<{
  summary: SecurityAuditSummary;
  results: PentestTestResult[];
}> {
  const results: PentestTestResult[] = [];

  // Test 1a: the server's real stored admin password (checked by the backend, not simulated)
  let status: any = null;
  try {
    const r = await fetch('/api/admin/security-status', { credentials: 'same-origin' });
    if (r.ok) status = await r.json();
  } catch {
    status = null;
  }
  const storageOk = !!status?.passwordStorage?.ok && status.passwordIsPlaintext === false;
  results.push({
    name: 'Server password storage (backend check)',
    scope: 'server',
    nameFa: 'نحوهٔ ذخیرهٔ رمز واقعی مدیر روی سرور',
    category: 'Authentication',
    passed: storageOk,
    severity: 'critical',
    details: status
      ? storageOk
        ? `بک‌اند، رکورد واقعی رمز مدیر در پایگاه داده را بررسی کرد: الگوریتم ${status.passwordStorage.algorithm}، سالت تصادفی ${status.passwordStorage.saltBits} بیتی، خروجی ${status.passwordStorage.hashBits} بیتی. رمز به صورت متن ساده ذخیره نشده است.`
        : 'رکورد رمز مدیر روی سرور قالب امن مورد انتظار (scrypt با سالت تصادفی) را ندارد.'
      : 'پاسخ وضعیت امنیتی از سرور دریافت نشد؛ این آزمون فقط با نشست معتبر مدیر قابل اجراست.',
    remediationFa: 'رمز با scrypt و سالت تصادفی ۱۲۸ بیتی در سرور هش می‌شود و مقایسه با زمان ثابت انجام می‌گیرد.',
  });

  // Test 1b: browser-side hash function only — says nothing about how real passwords are stored
  const samplePwd = 'test_admin_pwd_!@#';
  const hashed = await hashAdminPassword(samplePwd);
  const isHashProtected =
    hashed.startsWith('pbkdf2$') &&
    !hashed.includes(samplePwd) &&
    (await verifyAdminPassword(samplePwd, hashed)) &&
    !(await verifyAdminPassword('wrong_pwd', hashed));
  results.push({
    name: 'Browser-side hash function test',
    scope: 'local',
    nameFa: 'آزمون تابع هش سمت مرورگر (محلی)',
    category: 'Local check',
    passed: isHashProtected,
    severity: 'low',
    details:
      'یک رمز آزمایشی ساختگی در همین مرورگر با PBKDF2 هش و بررسی شد. این آزمون فقط درستی تابع هش در مرورگر را نشان می‌دهد و دربارهٔ نحوهٔ ذخیرهٔ رمزهای واقعی روی سرور چیزی ثابت نمی‌کند.',
    remediationFa: 'برای ذخیرهٔ واقعی رمز، به آزمون «نحوهٔ ذخیرهٔ رمز واقعی مدیر روی سرور» مراجعه کنید.',
  });
  // Test 2: XSS Injection in Image URLs
  const maliciousUrls = [
    'javascript:alert("XSS_EXPLOIT")',
    'data:text/html,<script>window.location="http://evil.com"</script>',
    'vbscript:msgbox("hacked")',
    'java\nscript:alert(1)',
    ' \tJaVaScRiPt:alert(1)',
    'data:image/svg+xml,<svg onload=alert(1)>',
    '//evil.example/x.png',
  ];
  const xssBlocked = maliciousUrls.every(url => sanitizeUrl(url, '/safe.png') === '/safe.png');
  results.push({
    name: 'DOM XSS & Pseudo-Protocol Filter',
    scope: 'local',
    nameFa: 'فیلتراسیون تزریق اسکریپت (XSS) و پروتکل‌های مخرب',
    category: 'Injection Protection',
    passed: xssBlocked,
    severity: 'high',
    details: xssBlocked
      ? 'تمام مسیرهای فایل و آدرس‌های URL فیلتر شده و پروتکل‌های خطرناک مانند javascript: به طور خودکار بلاک می‌شوند.'
      : 'آدرس‌های مخرب تزریقی بلاک نشدند.',
    remediationFa: 'اعمال اعتبارسنجی سخت‌گیرانه روی کلیه منابع عکس‌ها و پیوندهای خارجی.',
  });

  // Test 3: Admin API rejects requests without a valid session
  let apiProtected = false;
  try {
    const r = await fetch('/api/admin/inquiries', { credentials: 'omit' });
    apiProtected = r.status === 401;
  } catch {
    apiProtected = false;
  }
  results.push({
    name: 'Server-side Authentication',
    scope: 'server',
    nameFa: 'احراز هویت سمت سرور',
    category: 'Access Control',
    passed: apiProtected,
    severity: 'critical',
    details: apiProtected
      ? 'API مدیریت بدون نشست معتبر (کوکی HttpOnly) درخواست‌ها را رد می‌کند.'
      : 'API مدیریت در دسترس نیست یا بدون احراز هویت پاسخ می‌دهد.',
    remediationFa: 'سرور بک‌اند را اجرا کنید و مطمئن شوید مسیرهای /api/admin محافظت شده‌اند.',
  });

  // Test 5: security headers actually sent by the server
  let headers: Headers | null = null;
  try {
    headers = (await fetch('/', { method: 'HEAD', cache: 'no-store' })).headers;
  } catch {
    headers = null;
  }
  const csp = headers?.get('content-security-policy') || '';
  const headersOk =
    !!headers &&
    /frame-ancestors 'none'/.test(csp) &&
    /script-src 'self'(;|$)/.test(csp) &&
    !/unsafe-inline|unsafe-eval/.test(csp) &&
    headers.get('x-frame-options') === 'DENY' &&
    headers.get('x-content-type-options') === 'nosniff';
  results.push({
    name: 'Security headers (server response)',
    scope: 'server',
    nameFa: 'هدرهای امنیتی پاسخ سرور (CSP، ضد کلیک‌جکینگ)',
    category: 'Transport & Framing',
    passed: headersOk,
    severity: 'medium',
    details: headersOk
      ? 'پاسخ واقعی سرور دارای CSP بدون unsafe-inline، frame-ancestors none، X-Frame-Options: DENY و nosniff است.'
      : 'یک یا چند هدر امنیتی در پاسخ سرور وجود ندارد یا ضعیف است.',
    remediationFa: 'هدرها در بک‌اند Express برای همهٔ پاسخ‌ها تنظیم می‌شوند.',
  });
  // Test 6: Admin password configured on the server
  let hasCustomPassword = false;
  try {
    const r = await fetch('/api/admin/session');
    hasCustomPassword = r.ok && (await r.json()).needsSetup === false;
  } catch {
    hasCustomPassword = false;
  }
  results.push({
    name: 'Admin password configured',
    scope: 'server',
    nameFa: 'تنظیم کلمه عبور اختصاصی مدیر',
    category: 'Authentication',
    passed: hasCustomPassword,
    severity: 'high',
    details: hasCustomPassword
      ? 'رمز مدیر روی سرور تنظیم شده است.'
      : 'هنوز کلمه عبور اختصاصی تنظیم نشده است.',
    remediationFa: 'یک کلمه عبور قوی (حداقل ۱۰ کاراکتر) تنظیم کنید.',
  });

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  const score = Math.round((passedCount / totalCount) * 100);

  const summary: SecurityAuditSummary = {
    overallScore: score,
    grade: score >= 95 ? 'A+' : score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 50 ? 'C' : 'F',
    hashAlgorithm: 'scrypt (server)',
    failedAttemptsCount: 0,
    isRateLimited: false,
    rateLimitRemainingSeconds: 0,
    testsPassed: passedCount,
    totalTests: totalCount,
  };

  return { summary, results };
}
