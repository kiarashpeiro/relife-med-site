// Usage: node scripts/seo-smoke.mjs [baseUrl]
const B = process.argv[2] || 'http://127.0.0.1:3056';
const pick = (h, re) => (h.match(re) || [, '-'])[1];
for (const p of ['/', '/products', '/category/splints', '/category/wound-therapy', '/products/tech-hnd-01x', '/about', '/contact', '/products/nope', '/category/x', '/random', '/admin', '/products/%3Cscript%3E']) {
  const r = await fetch(B + p, { redirect: 'manual' });
  const h = await r.text();
  console.log(r.status, p, '|', pick(h, /<title>(.*?)<\/title>/), '| canon:', pick(h, /rel="canonical" href="([^"]+)"/), '| ld:', h.includes('application/ld+json'), '| noindex:', h.includes('noindex'));
}
for (const p of ['/catalog/tech-hnd-01x', '/video/tech-hnd-01x', '/catalog/nope']) {
  const r = await fetch(B + p, { redirect: 'manual' });
  console.log(r.status, p, '->', r.headers.get('location'));
}
console.log(await (await fetch(B + '/robots.txt')).text());
const sm = await (await fetch(B + '/sitemap.xml')).text();
console.log('sitemap urls:', (sm.match(/<loc>/g) || []).length);
const llms = await (await fetch(B + '/llms.txt')).text();
console.log(llms.slice(0, 300));
const prod = await (await fetch(B + '/products/tech-hnd-01x')).text();
console.log(prod.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1].slice(0, 700));
console.log('static asset:', (await fetch(B + '/brand/logo.png')).status, ' api:', (await fetch(B + '/api/health')).status);

// --- v3 checks: slug URLs, hidden prerender + skeleton, FAQ/llms sections ---
let fails = 0;
const check = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) fails++; };
const home = await (await fetch(B + '/')).text();
check('home: skeleton shell present', home.includes('app-skeleton'));
check('home: prerender visually hidden (sr-only)', /class="seo-prerender sr-only"/.test(home) && home.includes('.sr-only{'));
check('home: no visible raw prerender (h1 inside sr-only block)', home.indexOf('<h1>') > home.indexOf('seo-prerender'));
check('home: FAQPage JSON-LD iff FAQ section in llms', home.includes('"FAQPage"') === llms.includes('## پرسش‌های متداول'));
check('llms: contact section', llms.includes('## تماس'));
check('product: og:type=product', prod.includes('property="og:type" content="product"'));
// First product URL from the sitemap is the canonical (slug when set, else id):
// it must resolve 200 and canonicalise to itself.
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const prodLoc = locs.find(u => /\/products\/.+/.test(u));
if (prodLoc) {
  const path = new URL(prodLoc).pathname;
  const r = await fetch(B + path);
  const h = await r.text();
  check(`sitemap product ${path}: 200 + self-canonical`, r.status === 200 && pick(h, /rel="canonical" href="([^"]+)"/) === prodLoc);
  check('llms: product link uses canonical URL', llms.includes(`(${prodLoc})`));
}
if (fails) process.exitCode = 1;
console.log(fails ? `${fails} check(s) FAILED` : 'all v3 checks passed');
