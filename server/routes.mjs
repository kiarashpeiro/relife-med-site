// Public URL tree. Product ids never change, so every address below is permanent
// and safe to print as a QR code; only the content behind it is edited by the admin.
//
//   /                          home
//   /products                  full catalogue
//   /category/<slug>           product family (splints, wound-therapy, rehab-robotics)
//   /products/<slug-or-id>     product page (clean slug when set; id always resolves,
//                              canonical points at the slug form)
//   /catalog/<id>              QR: current catalogue of the product (302 to the file)
//   /video/<id>                QR: current video of the product (302 to the video)
//   /about, /contact
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let seed = { products: [], company: {} };
try {
  seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'), 'utf8'));
} catch {}

export const SITE = (process.env.SITE_URL || 'https://relifemedic.com').replace(/\/$/, '');

export const CATEGORIES = [
  {
    slug: 'splints',
    fa: 'آتل‌ها',
    title: 'خرید آتل طبی و ارتز (دست، مچ، انگشت، پا، گردن)',
    description:
      'انواع آتل طبی و ارتز ارتوپدی: آتل دست و مچ، آتل انگشت، ارتز پا و مچ پا، گردنبند طبی و کفی طبی هوشمند؛ مناسب توانبخشی پس از جراحی و آسیب‌های ارتوپدی.',
  },
  {
    slug: 'wound-therapy',
    fa: 'زخم‌تراپی',
    title: 'تجهیزات زخم‌تراپی، وکیوم تراپی (NPWT) و پانسمان پیشرفته',
    description:
      'دستگاه وکیوم تراپی زخم (NPWT)، پانسمان ماتریکس کلاژن و هیدروژل ترمیم بافت برای درمان زخم‌های مزمن، زخم دیابتی و زخم بستر.',
  },
  {
    slug: 'rehab-robotics',
    fa: 'ربات فیزیوتراپی',
    title: 'ربات فیزیوتراپی و تجهیزات توانبخشی رباتیک',
    description:
      'اسکلت بیرونی رباتیک اندام فوقانی، ربات توانبخشی راه‌رفتن و دستگاه CPM زانو برای کلینیک‌های فیزیوتراپی و مراکز توانبخشی.',
  },
];

export const categoryBySlug = slug => CATEGORIES.find(c => c.slug === slug) || null;
export const categoryByFa = fa => CATEGORIES.find(c => c.fa === fa) || CATEGORIES[0];

export function getProducts() {
  const db = load();
  return Array.isArray(db.products) ? db.products : seed.products;
}

export function getBrand() {
  const db = load();
  const c = seed.company || {};
  return {
    companyName: c.name || 'Relife med',
    legalName: c.legalName || '',
    phone: c.phone || '',
    email: c.email || '',
    salesEmail: c.salesEmail || '',
    address: c.address || '',
    ...(db.brandConfig || {}),
  };
}

// Only the id/slug is used in URLs; restrict both so they are always URL-safe.
// Slug shape must match server/validate.mjs (sanitizeProduct).
export const ID_RE = /^[A-Za-z0-9._-]{1,80}$/;
export const SLUG_RE = /^[a-z0-9-]{1,80}$/;

// Canonical URL key for a product: its clean slug when set (and valid), else the id.
export const productKey = p => (p && SLUG_RE.test(p.slug || '') ? p.slug : p?.id);
export const productPath = p => `/products/${encodeURIComponent(productKey(p))}`;

// Resolve /products/<key> by id OR slug. Exact id wins so legacy printed/QR
// addresses can never be hijacked by another product's slug.
export function findProduct(key) {
  const all = getProducts();
  return all.find(p => p.id === key) || all.find(p => p.slug && p.slug === key) || null;
}
