# Deployment (Ubuntu 24.04)

Architecture: Nginx (port 80/443) → Node/Express on `127.0.0.1:3001` (systemd service `relife`).
Data (admin password hash, inquiries, products, branding) is stored in `/var/lib/relife/db.json`.

## First-time setup
```bash
scp -P 9011 deploy/setup-server.sh root@SERVER:/tmp/
ssh -p 9011 root@SERVER "bash /tmp/setup-server.sh"
```

## Release
```bash
npm run build
cd server && npm install --omit=dev && cd ..
tar -czf relife-release.tar.gz dist server/package.json server/*.mjs server/node_modules
scp -P 9011 relife-release.tar.gz deploy/install-release.sh root@SERVER:/tmp/
ssh -p 9011 root@SERVER "bash /tmp/install-release.sh /tmp/relife-release.tar.gz"
```

## Admin password
```bash
cd /opt/relife/app/server
sudo -u relife DATA_DIR=/var/lib/relife node set-password.mjs 'NewStrongPass123'
systemctl restart relife
```

## HTTPS
The server cannot reach Let's Encrypt (outbound internet is blocked, and it is not reachable
from abroad), so certbot does not work there. The certificate is issued from a local machine
with a DNS-01 challenge through the Cloudflare API, then uploaded.

Certificates last 90 days. Renew before expiry (current one expires 2027-01-08):
```bash
mkdir acme && cd acme && npm init -y && npm install acme-client@5
cp ../deploy/issue-cert.mjs . && echo '{"type":"module"}' > package.json
CF_TOKEN_FILE=/path/to/cf_token.txt OUT_DIR=. node issue-cert.mjs
scp -P 9011 fullchain.pem privkey.pem ../deploy/nginx-ssl.sh root@SERVER:/tmp/
ssh -p 9011 root@SERVER "bash /tmp/nginx-ssl.sh"
```
The Cloudflare token needs `Zone → DNS → Edit` on relifemedic.com.

Keep the Cloudflare DNS records **DNS only (grey cloud)**: Cloudflare's edge servers are abroad
and cannot reach this server, so enabling the proxy causes error 522.

## Extra domains (redirect to relifemedic.com)
`relifemedic.org` (and www) redirects to `https://relifemedic.com`. To add or renew one:
```bash
DOMAINS=relifemedic.org,www.relifemedic.org CF_TOKEN_FILE=... OUT_DIR=. node issue-cert.mjs
scp -P 9011 fullchain.pem privkey.pem ../deploy/add-redirect-domain.sh root@SERVER:/tmp/
ssh -p 9011 root@SERVER "bash /tmp/add-redirect-domain.sh relifemedic.org"
```
Its certificate also lasts 90 days (current one expires around 2027-01-08).

## Backup
Copy `/var/lib/relife/db.json`.
