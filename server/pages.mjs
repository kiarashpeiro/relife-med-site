// Builds title/description/canonical/JSON-LD/body text for each public URL.
import { esc, clip } from './html.mjs';
import { SITE, CATEGORIES, categoryBySlug, categoryByFa, getProducts, getBrand, findProduct, ID_RE } from './routes.mjs';

// Uploaded (inline data:) images cannot be used in meta tags or JSON-LD: fall back to the logo
const abs = u =>
  !u ? '' : u.startsWith('data:') ? SITE + '/brand/logo.png' : /^https?:\/\//.test(u) ? u : SITE + (u.startsWith('/') ? u : '/' + u);
const productUrl = p => `${SITE}/products/${encodeURIComponent(p.id)}`;

function organization(brand) {
  return {
    '@type': 'MedicalBusiness',
    '@id': `${SITE}/#org`,
    name: brand.companyName,
    legalName: brand.legalName || undefined,
    url: SITE,
    logo: abs(brand.logoUrl || '/brand/logo.png'),
    telephone: brand.phone || undefined,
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
  const ld = {
    '@type': 'Product',
    '@id': productUrl(p) + '#product',
    name: p.title,
    alternateName: p.titleEn || undefined,
    sku: p.code,
    description: clip(p.fullDesc || p.shortDesc, 500),
    image: abs(p.image),
    category: `${p.mainCategory} > ${p.category}`,
    brand: { '@type': 'Brand', name: brand.companyName },
    url: productUrl(p),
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
    .map(p => `<li><a href="/products/${esc(encodeURIComponent(p.id))}">${esc(p.title)}</a> (${esc(p.code)}) — ${esc(clip(p.shortDesc, 160))}</li>`)
    .join('')}</ul>`;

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
      ld: [org, { '@type': 'WebSite', '@id': `${SITE}/#site`, url: SITE, name: brand.companyName, inLanguage: 'fa-IR', publisher: { '@id': `${SITE}/#org` } }],
      body: `<h1>${esc(brand.companyName)} — تجهیزات پزشکی، آتل و توانبخشی</h1><h2>دسته‌بندی محصولات</h2>${catLinks()}<h2>محصولات</h2>${productList(all)}`,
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
    return {
      title: `${c.title} | ${brand.companyName}`,
      description: c.description,
      canonical: url,
      ld: [
        org,
        breadcrumb([home, { name: 'محصولات', url: SITE + '/products' }, { name: c.fa, url }]),
        {
          '@type': 'CollectionPage',
          url,
          name: c.title,
          mainEntity: { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: productUrl(p) })) },
        },
      ],
      body: `<h1>${esc(c.title)}</h1><p>${esc(c.description)}</p>${productList(list)}`,
    };
  }

  if (parts[0] === 'products' && parts.length === 2) {
    if (!ID_RE.test(parts[1])) return null;
    const p = findProduct(parts[1]);
    if (!p) return null;
    const c = categoryByFa(p.mainCategory);
    const ind = p.specs?.clinicalIndications || [];
    return {
      title: `${p.title} | ${p.code} | خرید و استعلام قیمت | ${brand.companyName}`,
      description: clip(`${p.title} (${p.titleEn}) کد ${p.code}: ${p.shortDesc}`, 160),
      canonical: productUrl(p),
      image: abs(p.image),
      ld: [
        org,
        breadcrumb([home, { name: 'محصولات', url: SITE + '/products' }, { name: c.fa, url: `${SITE}/category/${c.slug}` }, { name: p.title, url: productUrl(p) }]),
        productLd(p, brand),
      ],
      body:
        `<h1>${esc(p.title)}</h1><p>${esc(p.titleEn)} — کد محصول ${esc(p.code)} — دسته ${esc(p.mainCategory)} / ${esc(p.category)}</p>` +
        `<p>${esc(p.fullDesc || p.shortDesc)}</p>` +
        (ind.length ? `<h2>موارد کاربرد بالینی</h2><ul>${ind.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
        `<p><a href="/catalog/${esc(encodeURIComponent(p.id))}">کاتالوگ محصول</a> · <a href="/video/${esc(encodeURIComponent(p.id))}">ویدیوی آموزشی</a> · <a href="/category/${c.slug}">${esc(c.title)}</a></p>`,
    };
  }

  if (parts.length === 1 && parts[0] === 'about') {
    return {
      title: `درباره ما | ${brand.companyName}`,
      description: clip(`${brand.companyName}: ${brand.legalName || ''} — طراحی و تأمین آتل‌های ارتوپدی، تجهیزات زخم‌تراپی و ربات‌های توانبخشی.`, 160),
      canonical: SITE + '/about',
      ld: [org, breadcrumb([home, { name: 'درباره ما', url: SITE + '/about' }])],
      body: `<h1>درباره ${esc(brand.companyName)}</h1><p>${esc(brand.legalName)}</p>`,
    };
  }

  if (parts.length === 1 && parts[0] === 'contact') {
    return {
      title: `تماس و استعلام قیمت | ${brand.companyName}`,
      description: `تماس با ${brand.companyName} برای استعلام قیمت آتل، تجهیزات توانبخشی و زخم‌تراپی. تلفن: ${brand.phone}`,
      canonical: SITE + '/contact',
      ld: [org, breadcrumb([home, { name: 'تماس با ما', url: SITE + '/contact' }])],
      body: `<h1>تماس با ما</h1><p>تلفن: ${esc(brand.phone)}</p><p>${esc(brand.address)}</p>`,
    };
  }

  return null;
}
