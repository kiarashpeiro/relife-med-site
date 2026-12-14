// Server-side validation for admin-supplied products and branding.
// Images must come from this site, an inline uploaded image, or an allow-listed host
// (the same list is used in the CSP img-src directive).

export const IMAGE_HOSTS = ['images.unsplash.com', 'i.ibb.co', 'i.postimg.cc'];

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const strList = (v, maxItems, maxLen) =>
  Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, maxItems).map(x => x.slice(0, maxLen)) : [];
const num = (v, min, max, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
};
const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);

function cleanPath(url) {
  return /^\/[A-Za-z0-9._~\-/%]*$/.test(url) && !url.startsWith('//') && !url.includes('..') ? url : null;
}

export function safeImageUrl(v, fallback = '') {
  if (typeof v !== 'string' || !v.trim()) return fallback;
  const url = v.trim();
  if (url.length <= 3_000_000 && /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(url)) return url;
  if (url.startsWith('/')) return cleanPath(url) ?? fallback;
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' && IMAGE_HOSTS.includes(u.hostname)) return u.href;
  } catch {}
  return fallback;
}

// Links opened by the visitor (video page, PDF catalogue): https or site-relative only
export function safeLinkUrl(v) {
  if (typeof v !== 'string' || !v.trim()) return undefined;
  const url = v.trim();
  if (url.startsWith('/')) return cleanPath(url) ?? undefined;
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' && !u.username && !u.password) return u.href.slice(0, 1000);
  } catch {}
  return undefined;
}

const MAIN_CATS = ['آتل‌ها', 'زخم‌تراپی', 'ربات فیزیوتراپی'];
const MAIN_CATS_EN = ['Splints', 'Wound Therapy', 'Physiotherapy Robotics'];
const VISUALS = [
  'hand_splint', 'leg_orthosis', 'finger_splint', 'neck_brace', 'motion_sensor', 'insole',
  'npwt_vacuum', 'wound_matrix', 'hydrogel_spray', 'robotic_exoskeleton', 'gait_robot', 'cpm_robot',
];
const STOCK = ['in_stock', 'low_stock', 'out_of_stock', 'pre_order'];

export function sanitizeProduct(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const id = str(p.id, 80);
  const code = str(p.code, 40);
  const title = str(p.title, 200);
  if (!id || !code || !title) return null;
  const specs = p.specs && typeof p.specs === 'object' ? p.specs : {};
  return {
    id,
    title,
    titleEn: str(p.titleEn, 200),
    code,
    mainCategory: pick(p.mainCategory, MAIN_CATS, MAIN_CATS[0]),
    mainCategoryEn: pick(p.mainCategoryEn, MAIN_CATS_EN, MAIN_CATS_EN[0]),
    category: str(p.category, 100),
    categoryEn: str(p.categoryEn, 100),
    shortDesc: str(p.shortDesc, 1000),
    fullDesc: str(p.fullDesc, 10000),
    image: safeImageUrl(p.image, '/brand/logo.png'),
    svgVisualType: pick(p.svgVisualType, VISUALS, 'hand_splint'),
    price: num(p.price, 0, 1e13),
    isPriceOnInquiry: p.isPriceOnInquiry === true,
    stock: Math.floor(num(p.stock, 0, 1e7)),
    stockStatus: pick(p.stockStatus, STOCK, 'out_of_stock'),
    discountPercent: p.discountPercent ? num(p.discountPercent, 0, 100) : undefined,
    videoUrl: safeLinkUrl(p.videoUrl),
    catalogPdfUrl: safeLinkUrl(p.catalogPdfUrl),
    specs: {
      dimensions: str(specs.dimensions, 200),
      weight: str(specs.weight, 100),
      materials: strList(specs.materials, 30, 200),
      batteryLife: specs.batteryLife ? str(specs.batteryLife, 100) : undefined,
      sensors: specs.sensors ? strList(specs.sensors, 30, 200) : undefined,
      rangeOfMotion: specs.rangeOfMotion ? str(specs.rangeOfMotion, 200) : undefined,
      sizes: strList(specs.sizes, 30, 50),
      certifications: strList(specs.certifications, 30, 200),
      clinicalIndications: strList(specs.clinicalIndications, 50, 300),
    },
    pdfPages: Array.isArray(p.pdfPages)
      ? p.pdfPages.slice(0, 30).map(pg => ({
          title: str(pg?.title, 200),
          sections: Array.isArray(pg?.sections)
            ? pg.sections.slice(0, 30).map(s => ({ heading: str(s?.heading, 200), text: str(s?.text, 5000) }))
            : [],
        }))
      : [],
    videoSteps: Array.isArray(p.videoSteps)
      ? p.videoSteps.slice(0, 50).map(s => ({
          time: str(s?.time, 20),
          title: str(s?.title, 200),
          description: str(s?.description, 2000),
        }))
      : [],
  };
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const color = (v, fallback) => (typeof v === 'string' && HEX.test(v) ? v : fallback);

export function sanitizeBrand(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const c = b.colors && typeof b.colors === 'object' ? b.colors : {};
  const a = b.announcement && typeof b.announcement === 'object' ? b.announcement : {};
  return {
    logoUrl: b.logoUrl ? safeImageUrl(b.logoUrl, '/brand/logo.png') : null,
    companyName: str(b.companyName, 120),
    companyNameEn: str(b.companyNameEn, 120),
    legalName: str(b.legalName, 200),
    slogan: str(b.slogan, 300),
    sloganEn: str(b.sloganEn, 300),
    phone: str(b.phone, 40),
    email: str(b.email, 120),
    salesEmail: str(b.salesEmail, 120),
    address: str(b.address, 500),
    workingHours: str(b.workingHours, 200),
    colors: {
      primary: color(c.primary, '#3F51B5'),
      primaryHover: color(c.primaryHover, '#303F9F'),
      cyan: color(c.cyan, '#0BCCEC'),
      accent: color(c.accent, '#00E676'),
      dark: color(c.dark, '#212121'),
      background: color(c.background, '#F8FAFC'),
    },
    heroBadge: str(b.heroBadge, 120),
    heroTitle: str(b.heroTitle, 300),
    heroSubtitle: str(b.heroSubtitle, 1000),
    heroHeadline: str(b.heroHeadline, 300),
    heroSubheadline: str(b.heroSubheadline, 1000),
    heroImage: safeImageUrl(b.heroImage, ''),
    storyHeading: str(b.storyHeading, 300),
    storyText: str(b.storyText, 5000),
    storyImage: safeImageUrl(b.storyImage, ''),
    announcement: {
      enabled: a.enabled === true,
      text: str(a.text, 500),
      badgeText: str(a.badgeText, 60),
      linkText: str(a.linkText, 60),
      linkTab: pick(a.linkTab, ['home', 'products', 'about', 'contact'], 'products'),
      type: pick(a.type, ['info', 'highlight', 'emergency'], 'info'),
    },
  };
}
