// Builds title/description/canonical/JSON-LD/body text for each public URL.
import { esc, clip } from './html.mjs';
import { SITE, CATEGORIES, categoryBySlug, categoryByFa, getProducts, getBrand, findProduct, productPath, ID_RE } from './routes.mjs';

// Uploaded (inline data:) images cannot be used in meta tags or JSON-LD: fall back to the logo
const abs = u =>
  !u ? '' : u.startsWith('data:') ? SITE + '/brand/logo.png' : /^https?:\/\//.test(u) ? u : SITE + (u.startsWith('/') ? u : '/' + u);
// Canonical product URL: clean slug when set, id otherwise (id URLs keep resolving)
const productUrl = p => SITE + productPath(p);
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const emailOf = brand => [brand.email, brand.salesEmail].find(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '')) || '';

function organization(brand) {
  return {
    '@type': 'MedicalBusiness',
    '@id': `${SITE}/#org`,
    name: brand.companyName,
    legalName: brand.legalName || undefined,
    url: SITE,
    logo: abs(brand.logoUrl || '/brand/logo.png'),
    telephone: brand.phone || undefined,
    // No sameAs: the company has no verified social profiles to claim yet
    email: emailOf(brand) || undefined,
    address: brand.address ? { '@type': 'PostalAddress', streetAddress: brand.address, addressCountry: 'IR' } : undefined,
  };
}

function breadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

function productLd(p, brand) {
  const availability = {
    in_stock: 'InStock',
    low_stock: 'LimitedAvailability',
    out_of_stock: 'OutOfStock',
    pre_order: 'PreOrder',
  }[p.stockStatus] || 'InStock';
  // Main image first, then gallery; data: uploads collapse to the logo via abs(), so dedupe
  const images = [...new Set([p.image, ...(Array.isArray(p.gallery) ? p.gallery : [])].map(abs).filter(Boolean))];
  const specRows = (Array.isArray(p.specTable) ? p.specTable : []).filter(r => clean(r?.label) && clean(r?.value));
  const ld = {
    '@type': 'Product',
    '@id': productUrl(p) + '#product',
    name: p.title,
    alternateName: p.titleEn || undefined,
    sku: p.code,
    description: clip(p.fullDesc || p.shortDesc, 500),
    image: images.length > 1 ? images : images[0],
    category: `${p.mainCategory} > ${p.category}`,
    brand: { '@type': 'Brand', name: brand.companyName },
    url: productUrl(p),
    keywords: Array.isArray(p.tags) && p.tags.length ? p.tags.join(', ') : undefined,
    additionalProperty: specRows.length
      ? specRows.map(r => ({ '@type': 'PropertyValue', name: clean(r.label), value: clean(r.value) }))
      : undefined,
  };
  if (!p.isPriceOnInquiry && p.price > 0) {
    // schema.org prices use ISO 4217; site prices are toman, IRR = toman × 10
    ld.offers = {
      '@type': 'Offer',
      price: Math.round(p.price * (1 - (p.discountPercent || 0) / 100) * 10),
      priceCurrency: 'IRR',
      availability: `https://schema.org/${availability}`,
      url: productUrl(p),
      seller: { '@id': `${SITE}/#org` },
    };
  }
  return ld;
}

const productList = list =>
  `<ul>${list
    .map(p => `<li><a href="${esc(productPath(p))}">${esc(p.title)}</a> (${esc(p.code)}) — ${esc(clip(p.shortDesc, 160))}</li>`)
    .join('')}</ul>`;

// FAQPage schema + readable Q&A, only when the admin has actually filled brand.faqs
const faqItems = brand =>
  (Array.isArray(brand.faqs) ? brand.faqs : []).filter(f => clean(f?.question) && clean(f?.answer));
const faqLd = brand => {
  const items = faqItems(brand);
  return items.length
    ? [{
        '@type': 'FAQPage',
        '@id': `${SITE}/#faq`,
        mainEntity: items.map(f => ({
          '@type': 'Question',
          name: clean(f.question),
          acceptedAnswer: { '@type': 'Answer', text: clean(f.answer) },
        })),
      }]
    : [];
};
const faqBody = brand => {
  const items = faqItems(brand);
  return items.length
    ? `<h2>پرسش‌های متداول</h2>${items.map(f => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}`
    : '';
};

const catLinks = () =>
  `<ul>${CATEGORIES.map(c => `<li><a href="/category/${c.slug}">${esc(c.title)}</a></li>`).join('')}</ul>`;

// Returns null for unknown URLs (served as 404 with noindex)
export function pageFor(pathname) {
  const brand = getBrand();
  const org = organization(brand);
  const home = { name: 'خانه', url: SITE + '/' };
  const all = getProducts();
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean).map(decodeURIComponent);

  if (parts.length === 0) {
    return {
      title: `${brand.companyName} | فروش آتل طبی، تجهیزات توانبخشی، زخم‌تراپی و ربات فیزیوتراپی`,
      description:
        'فروش و استعلام قیمت آتل طبی و ارتز (دست، مچ، انگشت، پا، گردن)، تجهیزات توانبخشی و فیزیوتراپی، دستگاه وکیوم تراپی زخم و ربات‌های توانبخشی برای بیماران، کلینیک‌ها و بیمارستان‌ها.',
      canonical: SITE + '/',
      ld: [org, { '@type': 'WebSite', '@id': `${SITE}/#site`, url: SITE, name: brand.companyName, inLanguage: 'fa-IR', publisher: { '@id': `${SITE}/#org` } }, ...faqLd(brand)],
      body: `<h1>${esc(brand.companyName)} — تجهیزات پزشکی، آتل و توانبخشی</h1><h2>دسته‌بندی محصولات</h2>${catLinks()}<h2>محصولات</h2>${productList(all)}${faqBody(brand)}`,
    };
  }

  if (parts[0] === 'products' && parts.length === 1) {
    return {
      title: `کاتالوگ محصولات | آتل طبی، توانبخشی و زخم‌تراپی | ${brand.companyName}`,
      description: `فهرست کامل ${all.length} محصول: آتل‌ها و ارتزها، تجهیزات زخم‌تراپی و ربات‌های فیزیوتراپی، همراه با مشخصات فنی، کاتالوگ و استعلام قیمت.`,
      canonical: SITE + '/products',
      ld: [org, breadcrumb([home, { name: 'محصولات', url: SITE + '/products' }])],
      body: `<h1>کاتالوگ محصولات</h1>${catLinks()}${productList(all)}`,
    };
  }

  if (parts[0] === 'category' && parts.length === 2) {
    const c = categoryBySlug(parts[1]);
    if (!c) return null;
    const list = all.filter(p => p.mainCategory === c.fa);
    const url = `${SITE}/category/${c.slug}`;
    // Admin-editable category meta (brand.categorySeo), keyed by slug or fa name;
    // falls back to the built-in category copy field by field
    const seo = brand.categorySeo?.[c.slug] || brand.categorySeo?.[c.fa] || {};
    const title = clean(seo.title) || c.title;
    const description = clean(seo.description) || c.description;
    return {
      title: `${title} | ${brand.companyName}`,
      description: clip(description, 300),
      canonical: url,
      ld: [
        org,
        breadcrumb([home, { name: 'محصولات', url: SITE + '/products' }, { name: c.fa, url }]),
        {
          '@type': 'CollectionPage',
          url,
          name: title,
          description: clip(description, 300),
          mainEntity: { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: productUrl(p) })) },
        },
      ],
      body: `<h1>${esc(title)}</h1><p>${esc(description)}</p>${productList(list)}`,
    };
  }

  if (parts[0] === 'products' && parts.length === 2) {
    if (!ID_RE.test(parts[1])) return null;
    const p = findProduct(parts[1]); // slug OR id; canonical below is the slug form when set
    if (!p) return null;
    const c = categoryByFa(p.mainCategory);
    const ind = p.specs?.clinicalIndications || [];
    const specRows = (Array.isArray(p.specTable) ? p.specTable : []).filter(r => clean(r?.label) || clean(r?.value));
    return {
      // Admin SEO overrides win; otherwise the generated title/description
      title: clean(p.seoTitle) || `${p.title} | ${p.code} | خرید و استعلام قیمت | ${brand.companyName}`,
      description: clip(clean(p.seoDescription) || `${p.title} (${p.titleEn}) کد ${p.code}: ${p.shortDesc}`, 300),
      canonical: productUrl(p),
      image: abs(p.image),
      ogType: 'product',
      ld: [
        org,
        breadcrumb([home, { name: 'محصولات', url: SITE + '/products' }, { name: c.fa, url: `${SITE}/category/${c.slug}` }, { name: p.title, url: productUrl(p) }]),
        productLd(p, brand),
      ],
      body:
        `<h1>${esc(p.title)}</h1><p>${esc(p.titleEn)} — کد محصول ${esc(p.code)} — دسته ${esc(p.mainCategory)} / ${esc(p.category)}</p>` +
        `<p>${esc(p.fullDesc || p.shortDesc)}</p>` +
        (specRows.length
          ? `<h2>مشخصات فنی</h2><table>${specRows.map(r => `<tr><th>${esc(r.label)}</th><td>${esc(r.value)}</td></tr>`).join('')}</table>`
          : '') +
        (ind.length ? `<h2>موارد کاربرد بالینی</h2><ul>${ind.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
        (Array.isArray(p.tags) && p.tags.length ? `<p>برچسب‌ها: ${esc(p.tags.join('، '))}</p>` : '') +
        `<p><a href="/catalog/${esc(encodeURIComponent(p.id))}">کاتالوگ محصول</a> · <a href="/video/${esc(encodeURIComponent(p.id))}">ویدیوی آموزشی</a> · <a href="/category/${c.slug}">${esc(c.title)}</a></p>`,
    };
  }

  if (parts.length === 1 && parts[0] === 'about') {
    const a = brand.about || {};
    const certs = (Array.isArray(brand.certificates) ? brand.certificates : []).filter(x => clean(x?.title));
    return {
      title: `درباره ما | ${brand.companyName}`,
      description: clip(clean(a.intro) || `${brand.companyName}: ${brand.legalName || ''} — طراحی و تأمین آتل‌های ارتوپدی، تجهیزات زخم‌تراپی و ربات‌های توانبخشی.`, 300),
      canonical: SITE + '/about',
      ld: [org, breadcrumb([home, { name: 'درباره ما', url: SITE + '/about' }])],
      body:
        `<h1>${esc(clean(a.heading) || `درباره ${brand.companyName}`)}</h1><p>${esc(brand.legalName)}</p>` +
        (clean(a.intro) ? `<p>${esc(a.intro)}</p>` : '') +
        (clean(a.mission) ? `<h2>مأموریت</h2><p>${esc(a.mission)}</p>` : '') +
        (clean(a.vision) ? `<h2>چشم‌انداز</h2><p>${esc(a.vision)}</p>` : '') +
        (certs.length
          ? `<h2>گواهینامه‌ها و مجوزها</h2><ul>${certs.map(x => `<li>${esc(x.title)}${clean(x.issuer) ? ` — ${esc(x.issuer)}` : ''}${clean(x.year) ? ` (${esc(x.year)})` : ''}</li>`).join('')}</ul>`
          : ''),
    };
  }

  if (parts.length === 1 && parts[0] === 'contact') {
    const email = emailOf(brand);
    return {
      title: `تماس و استعلام قیمت | ${brand.companyName}`,
      description: `تماس با ${brand.companyName} برای استعلام قیمت آتل، تجهیزات توانبخشی و زخم‌تراپی. تلفن: ${brand.phone}`,
      canonical: SITE + '/contact',
      ld: [org, breadcrumb([home, { name: 'تماس با ما', url: SITE + '/contact' }])],
      body:
        `<h1>تماس با ما</h1><p>تلفن: ${esc(brand.phone)}</p>` +
        (email ? `<p>ایمیل: <a href="mailto:${esc(email)}">${esc(email)}</a></p>` : '') +
        `<p>${esc(brand.address)}</p>`,
    };
  }

  return null;
}
