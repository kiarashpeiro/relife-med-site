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
console.log((await (await fetch(B + '/llms.txt')).text()).slice(0, 300));
const prod = await (await fetch(B + '/products/tech-hnd-01x')).text();
console.log(prod.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1].slice(0, 700));
console.log('static asset:', (await fetch(B + '/brand/logo.png')).status, ' api:', (await fetch(B + '/api/health')).status);
