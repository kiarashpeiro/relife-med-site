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
    slug: /^[a-z0-9-]{1,80}$/.test(p.slug || '') ? p.slug : undefined,
    gallery: Array.isArray(p.gallery) ? p.gallery.slice(0, 12).map(u => safeImageUrl(u, '')).filter(Boolean) : [],
    tags: strList(p.tags, 20, 60),
    featured: p.featured === true,
    sortOrder: Number.isFinite(Number(p.sortOrder)) ? Math.floor(num(p.sortOrder, -10000, 10000)) : undefined,
    specTable: Array.isArray(p.specTable) ? p.specTable.slice(0, 40).map(r => ({ label: str(r?.label, 120), value: str(r?.value, 300) })).filter(r => r.label || r.value) : [],
    seoTitle: str(p.seoTitle, 200),
    seoDescription: str(p.seoDescription, 400),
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
    homeSections: Array.isArray(b.homeSections) ? b.homeSections.slice(0, 12).map(s => ({
      id: str(s?.id, 40), type: pick(s?.type, ['hero','featured','categories','story','certificates','testimonials','faq','cta'], 'story'),
      enabled: s?.enabled !== false, title: str(s?.title, 200), subtitle: str(s?.subtitle, 400), body: str(s?.body, 3000),
      image: s?.image ? safeImageUrl(s.image, '') : '',
    })).filter(s => s.id) : undefined,
    certificates: Array.isArray(b.certificates) ? b.certificates.slice(0, 30).map(c => ({
      id: str(c?.id, 40) || Math.random().toString(36).slice(2, 9), title: str(c?.title, 200), issuer: str(c?.issuer, 200),
      year: str(c?.year, 20), image: c?.image ? safeImageUrl(c.image, '') : '', description: str(c?.description, 1000),
    })).filter(c => c.title) : undefined,
    partners: Array.isArray(b.partners) ? b.partners.slice(0, 30).map(x => ({
      id: str(x?.id, 40) || Math.random().toString(36).slice(2, 9), name: str(x?.name, 160), logo: x?.logo ? safeImageUrl(x.logo, '') : '',
    })).filter(x => x.name) : undefined,
    testimonials: Array.isArray(b.testimonials) ? b.testimonials.slice(0, 30).map(x => ({
      id: str(x?.id, 40) || Math.random().toString(36).slice(2, 9), name: str(x?.name, 120), role: str(x?.role, 160), text: str(x?.text, 1500),
    })).filter(x => x.text) : undefined,
    faqs: Array.isArray(b.faqs) ? b.faqs.slice(0, 30).map(x => ({ question: str(x?.question, 300), answer: str(x?.answer, 2000) })).filter(x => x.question && x.answer) : undefined,
    about: b.about && typeof b.about === 'object' ? {
      heading: str(b.about.heading, 300), intro: str(b.about.intro, 4000), mission: str(b.about.mission, 2000),
      vision: str(b.about.vision, 2000), image: b.about.image ? safeImageUrl(b.about.image, '') : '',
      values: Array.isArray(b.about.values) ? b.about.values.slice(0, 12).map(v => ({ title: str(v?.title, 120), text: str(v?.text, 800) })).filter(v => v.title) : [],
      stats: Array.isArray(b.about.stats) ? b.about.stats.slice(0, 8).map(v => ({ value: str(v?.value, 40), label: str(v?.label, 120) })).filter(v => v.value) : [],
    } : undefined,
    categorySeo: b.categorySeo && typeof b.categorySeo === 'object' && !Array.isArray(b.categorySeo)
      ? Object.fromEntries(Object.entries(b.categorySeo).slice(0, 30).map(([k, v]) => [String(k).slice(0, 100), { title: str(v?.title, 200), description: str(v?.description, 400) }]))
      : undefined,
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
