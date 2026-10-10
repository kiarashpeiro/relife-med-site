// Issues a Let's Encrypt certificate via DNS-01 using the Cloudflare API.
// Needed because the server cannot reach Let's Encrypt (and is not reachable from abroad).
// Usage: CF_TOKEN_FILE=path OUT_DIR=path node issue-cert.mjs
// Requires: npm install acme-client@5 (in the folder you run it from)
import fs from 'node:fs';
import path from 'node:path';
import acme from 'acme-client';

const DOMAINS = ['relifemedic.com', 'www.relifemedic.com'];
const EMAIL = process.env.ACME_EMAIL || 'ruzbehrahkuy1384@gmail.com';
const TOKEN = fs.readFileSync(process.env.CF_TOKEN_FILE, 'utf8').trim();
const OUT_DIR = process.env.OUT_DIR || '.';
const CF = 'https://api.cloudflare.com/client/v4';

async function cf(pathname, options = {}) {
  const res = await fetch(CF + pathname, {
    ...options,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!data.success) throw new Error(`Cloudflare: ${JSON.stringify(data.errors)}`);
  return data.result;
}

const [zone] = await cf('/zones?name=relifemedic.com');
const created = [];

const accountKeyPath = path.join(OUT_DIR, 'account.key');
const accountKey = fs.existsSync(accountKeyPath)
  ? fs.readFileSync(accountKeyPath)
  : await acme.crypto.createPrivateKey();
fs.writeFileSync(accountKeyPath, accountKey);

const client = new acme.Client({ directoryUrl: acme.directory.letsencrypt.production, accountKey });
const [key, csr] = await acme.crypto.createCsr({ commonName: DOMAINS[0], altNames: DOMAINS });

try {
  const cert = await client.auto({
    csr,
    email: EMAIL,
    termsOfServiceAgreed: true,
    challengePriority: ['dns-01'],
    challengeCreateFn: async (authz, _challenge, keyAuthorization) => {
      const record = await cf(`/zones/${zone.id}/dns_records`, {
        method: 'POST',
        body: JSON.stringify({
          type: 'TXT',
          name: `_acme-challenge.${authz.identifier.value}`,
          content: keyAuthorization,
          ttl: 60,
        }),
      });
      created.push(record.id);
      await new Promise(r => setTimeout(r, 20000));
    },
    challengeRemoveFn: async () => {},
  });
  fs.writeFileSync(path.join(OUT_DIR, 'fullchain.pem'), cert);
  fs.writeFileSync(path.join(OUT_DIR, 'privkey.pem'), key);
  console.log('CERT_OK');
} finally {
  for (const id of created) {
    await cf(`/zones/${zone.id}/dns_records/${id}`, { method: 'DELETE' }).catch(() => {});
  }
}
