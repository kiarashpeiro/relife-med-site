// Express routes for the public URL tree, permanent QR redirects and crawler files.
import fs from 'node:fs';
import path from 'node:path';
import { esc, jsonLd } from './html.mjs';
import { pageFor } from './pages.mjs';
import { SITE, CATEGORIES, getProducts, getBrand, findProduct, productPath, ID_RE } from './routes.mjs';

// Instant loading shell + visually-hidden prerender. The built index.html already
// carries both (see repo index.html); these copies only backfill a stale dist whose
// template predates the shell, so users never see a flash of raw crawler text.
const SHELL_STYLE =
  '<style>.sr-only{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0}' +
  '.app-skeleton{max-width:72rem;margin:0 auto;padding:1rem}.app-skeleton .sk{background:#e2e8f0;border-radius:.75rem;animation:sk-pulse 1.4s ease-in-out infinite}' +
  '.app-skeleton .sk-bar{height:3.5rem;margin-bottom:1.5rem}.app-skeleton .sk-hero{height:16rem;margin-bottom:1.5rem}' +
  '.app-skeleton .sk-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(10rem,1fr));gap:1rem}.app-skeleton .sk-card{height:9rem}' +
  '@keyframes sk-pulse{0%,100%{opacity:1}50%{opacity:.45}}@media (prefers-color-scheme:dark){body{background:#0f172a}.app-skeleton .sk{background:#1e293b}}' +
  '@media (prefers-reduced-motion:reduce){.app-skeleton .sk{animation:none}}</style>';
const SKELETON =
  '<div class="app-skeleton" aria-hidden="true"><div class="sk sk-bar"></div><div class="sk sk-hero"></div>' +
  '<div class="sk-row"><div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card"></div></div></div>';

let template = null;
function getTemplate(staticDir) {
  if (!template || process.env.NODE_ENV !== 'production') {
    template = fs.readFileSync(path.join(staticDir, 'index.html'), 'utf8');
  }
  return template;
}

function render(staticDir, page, { noindex = false } = {}) {
  let html = getTemplate(staticDir);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`);
  html = html.replace(/\s*<meta name="description"[^>]*>/, '');
  html = html.replace(/\s*<meta property="og:[^>]*>/g, '');
  const head = [
    `<meta name="description" content="${esc(page.description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${esc(page.canonical)}" />`,
    `<meta property="og:type" content="${esc(page.ogType || 'website')}" />`,
    `<meta property="og:site_name" content="Relife med" />`,
    `<meta property="og:locale" content="fa_IR" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    page.canonical ? `<meta property="og:url" content="${esc(page.canonical)}" />` : '',
    `<meta property="og:image" content="${esc(page.image || SITE + '/brand/logo.png')}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    page.ld ? jsonLd({ '@context': 'https://schema.org', '@graph': page.ld }) : '',
  ]
    .filter(Boolean)
    .join('\n    ');
  if (!html.includes('.sr-only')) html = html.replace('</head>', `    ${SHELL_STYLE}\n  </head>`);
  html = html.replace('</head>', `    ${head}\n  </head>`);
  // Readable content for crawlers / AI agents that do not run JavaScript, kept in the
  // DOM but visually hidden (sr-only, not display:none) so it never flashes as raw
  // text before React mounts and replaces #root's children (skeleton included).
  const prerender = page.body ? `<div class="seo-prerender sr-only">${page.body}</div>` : '';
  if (html.includes('<div data-prerender-slot></div>')) {
    html = html.replace('<div data-prerender-slot></div>', prerender);
  } else if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', `<div id="root">${SKELETON}${prerender}</div>`);
  }
  return html;
}

const NOT_FOUND = {
  title: 'صفحه پیدا نشد | Relife med',
  description: 'صفحهٔ مورد نظر وجود ندارد.',
  body: '<h1>صفحه پیدا نشد</h1><p><a href="/">بازگشت به صفحهٔ اصلی</a></p>',
};

export function mountSeo(app, staticDir) {
  // Permanent QR addresses: always resolve to the product's *current* file.
  // 302 (not 301) so browsers/scanners never cache an old target.
  const qr = (field, label) => (req, res) => {
    const id = req.params.id;
    const p = ID_RE.test(id) ? findProduct(id) : null;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    if (!p) return res.status(404).type('html').send(render(staticDir, NOT_FOUND, { noindex: true }));
    // No file uploaded yet: fall back to the product page, which shows the built-in catalogue/video steps
    const target = p[field] || `${productPath(p)}?open=${label}`;
    res.redirect(302, target);
  };
  app.get('/catalog/:id', qr('catalogPdfUrl', 'catalog'));
  app.get('/video/:id', qr('videoUrl', 'video'));

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /admin', 'Disallow: /catalog/', 'Disallow: /video/', '', `Sitemap: ${SITE}/sitemap.xml`, ''].join('\n')
    );
  });

  app.get('/sitemap.xml', (_req, res) => {
    // lastmod only when a real timestamp exists on the record; never fabricate one
    const lastmod = v => {
      const d = v ? new Date(v) : null;
      return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : '';
    };
    const urls = [
      { loc: '/', pr: '1.0' },
      { loc: '/products', pr: '0.9' },
      ...CATEGORIES.map(c => ({ loc: `/category/${c.slug}`, pr: '0.8' })),
      ...getProducts().map(p => ({ loc: productPath(p), pr: '0.7', mod: lastmod(p.updatedAt) })),
      { loc: '/about', pr: '0.5' },
      { loc: '/contact', pr: '0.5' },
    ];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls
          .map(u => `  <url><loc>${esc(SITE + u.loc)}</loc>${u.mod ? `<lastmod>${u.mod}</lastmod>` : ''}<priority>${u.pr}</priority></url>`)
          .join('\n') +
        '\n</urlset>\n'
    );
  });

  // Short machine-readable summary for AI assistants (GEO)
  app.get('/llms.txt', (_req, res) => {
    const brand = getBrand();
    const one = s => String(s ?? '').replace(/\s+/g, ' ').trim();
    const certs = (Array.isArray(brand.certificates) ? brand.certificates : []).filter(c => one(c?.title));
    const faqs = (Array.isArray(brand.faqs) ? brand.faqs : []).filter(f => one(f?.question) && one(f?.answer));
    const about = brand.about || {};
    const email = [brand.email, brand.salesEmail].find(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || ''));
    const lines = [
      `# ${brand.companyName || 'Relife med'}`,
      '',
      '> فروش و تأمین آتل طبی و ارتز، تجهیزات توانبخشی، تجهیزات زخم‌تراپی و ربات‌های فیزیوتراپی در ایران. استعلام قیمت از طریق فرم سایت یا تلفن.',
      '',
      '## دسته‌بندی‌ها',
      ...CATEGORIES.map(c => {
        const seo = brand.categorySeo?.[c.slug] || brand.categorySeo?.[c.fa] || {};
        return `- [${one(seo.title) || c.title}](${SITE}/category/${c.slug}): ${one(seo.description) || c.description}`;
      }),
      '',
      '## محصولات',
      ...getProducts().map(p => `- [${p.title} (${p.code})](${SITE}${productPath(p)}): ${one(p.seoDescription) || one(p.shortDesc)}`),
      '',
      ...(certs.length
        ? [
            '## گواهینامه‌ها و مجوزها',
            ...certs.map(c => `- ${one(c.title)}${one(c.issuer) ? ` — ${one(c.issuer)}` : ''}${one(c.year) ? ` (${one(c.year)})` : ''}${one(c.description) ? `: ${one(c.description)}` : ''}`),
            '',
          ]
        : []),
      ...(one(about.intro) || one(about.mission)
        ? [
            '## درباره ما',
            ...(one(about.heading) ? [one(about.heading), ''] : []),
            ...(one(about.intro) ? [one(about.intro), ''] : []),
            ...(one(about.mission) ? [`مأموریت: ${one(about.mission)}`, ''] : []),
            ...(one(about.vision) ? [`چشم‌انداز: ${one(about.vision)}`, ''] : []),
          ]
        : []),
      ...(faqs.length
        ? ['## پرسش‌های متداول', ...faqs.flatMap(f => [`### ${one(f.question)}`, one(f.answer), ''])]
        : []),
      '## تماس',
      ...(one(brand.phone) ? [`- تلفن: ${one(brand.phone)}`] : []),
      ...(email ? [`- ایمیل: ${email}`] : []),
      ...(one(brand.address) ? [`- نشانی: ${one(brand.address)}`] : []),
      `- [تماس و استعلام قیمت](${SITE}/contact)`,
      `- [درباره ما](${SITE}/about)`,
      '',
    ];
    res.type('text/plain; charset=utf-8').send(lines.join('\n'));
  });

  // Old SPA paths used before the URL tree existed
  app.get('/admin', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex');
    next();
  });

  return (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    if (req.path === '/admin') {
      return res.type('html').send(render(staticDir, { ...NOT_FOUND, title: 'Relife med', body: '' }, { noindex: true }));
    }
    const page = pageFor(req.path);
    if (!page) return res.status(404).type('html').send(render(staticDir, NOT_FOUND, { noindex: true }));
    res.type('html').send(render(staticDir, page));
  };
}
