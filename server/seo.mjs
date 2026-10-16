// Express routes for the public URL tree, permanent QR redirects and crawler files.
import fs from 'node:fs';
import path from 'node:path';
import { esc, jsonLd } from './html.mjs';
import { pageFor } from './pages.mjs';
import { SITE, CATEGORIES, getProducts, findProduct, ID_RE } from './routes.mjs';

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
    `<meta property="og:type" content="website" />`,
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
  html = html.replace('</head>', `    ${head}\n  </head>`);
  // Readable content for crawlers / AI agents that do not run JavaScript; React replaces it on load
  html = html.replace('<div id="root"></div>', `<div id="root">${page.body || ''}</div>`);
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
    const target = p[field] || `/products/${encodeURIComponent(p.id)}?open=${label}`;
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
    const urls = [
      { loc: '/', pr: '1.0' },
      { loc: '/products', pr: '0.9' },
      ...CATEGORIES.map(c => ({ loc: `/category/${c.slug}`, pr: '0.8' })),
      ...getProducts().map(p => ({ loc: `/products/${encodeURIComponent(p.id)}`, pr: '0.7' })),
      { loc: '/about', pr: '0.5' },
      { loc: '/contact', pr: '0.5' },
    ];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls.map(u => `  <url><loc>${esc(SITE + u.loc)}</loc><priority>${u.pr}</priority></url>`).join('\n') +
        '\n</urlset>\n'
    );
  });

  // Short machine-readable summary for AI assistants (GEO)
  app.get('/llms.txt', (_req, res) => {
    const lines = [
      '# Relife med',
      '',
      '> فروش و تأمین آتل طبی و ارتز، تجهیزات توانبخشی، تجهیزات زخم‌تراپی و ربات‌های فیزیوتراپی در ایران. استعلام قیمت از طریق فرم سایت یا تلفن.',
      '',
      '## دسته‌بندی‌ها',
      ...CATEGORIES.map(c => `- [${c.title}](${SITE}/category/${c.slug}): ${c.description}`),
      '',
      '## محصولات',
      ...getProducts().map(p => `- [${p.title} (${p.code})](${SITE}/products/${encodeURIComponent(p.id)}): ${String(p.shortDesc || '').replace(/\s+/g, ' ')}`),
      '',
      '## صفحات',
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
