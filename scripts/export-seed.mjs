// Exports the built-in catalogue (src/data/products.ts) to server/seed.json so the
// backend can render SEO pages / sitemap even before an admin saves anything.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const out = path.resolve('node_modules/.cache/seed-bundle.mjs');
await build({
  entryPoints: ['src/data/products.ts'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: out,
  logLevel: 'error',
});
const { PRODUCTS_DATA, COMPANY_INFO } = await import(pathToFileURL(out).href);
fs.writeFileSync(
  path.resolve('server/seed.json'),
  JSON.stringify({ products: PRODUCTS_DATA, company: COMPANY_INFO })
);
console.log(`seed.json: ${PRODUCTS_DATA.length} products`);
