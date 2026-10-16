// Public URL tree. Product ids never change, so every address below is permanent
// and safe to print as a QR code; only the content behind it is edited by the admin.
//
//   /                          home
//   /products                  full catalogue
//   /category/<slug>           product family (splints, wound-therapy, rehab-robotics)
//   /products/<id>             product page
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
    address: c.address || '',
    ...(db.brandConfig || {}),
  };
}

export const findProduct = id => getProducts().find(p => p.id === id) || null;

// Only the id is used in URLs; restrict it so it is always URL-safe
export const ID_RE = /^[A-Za-z0-9._-]{1,80}$/;
