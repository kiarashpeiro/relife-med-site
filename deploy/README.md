# Deployment

Architecture: Nginx (port 80/443) → Node/Express on `127.0.0.1:3001` (systemd service).
Data (admin password hash, inquiries, products, branding) is stored in `db.json` inside the
service's `DATA_DIR`, outside the app folder. A release never replaces it.

> **Names differ between servers. Check before running anything.**
>
> | | Fresh server made by `setup-server.sh` | Current live server (checked 2026-11-25) |
> |---|---|---|
> | OS | Ubuntu 24.04 | Ubuntu 22.04 |
> | systemd service | `relife` | `relife-med` |
> | Database | `/var/lib/relife/db.json` | `/var/lib/relife-med/db.json` |
> | App folder | `/opt/relife/app` | `/opt/relife/app` |
> | SSH port | 9011 | 22 |
>
> To see the real values on any server:
> ```bash
> systemctl list-units --type=service | grep -i relife
> systemctl cat relife-med 2>/dev/null || systemctl cat relife
> ```
> The commands below use `relife` and `/var/lib/relife`; replace them with what the server shows.
> `install-release.sh` detects the service name by itself.

## First-time setup
```bash
scp -P 9011 deploy/setup-server.sh root@SERVER:/tmp/
ssh -p 9011 root@SERVER "bash /tmp/setup-server.sh"
```

## Release
```bash
npm run build
cd server && npm install --omit=dev && cd ..
tar -czf relife-release.tar.gz dist server/package.json server/*.mjs server/seed.json server/node_modules
scp -P 9011 relife-release.tar.gz deploy/install-release.sh root@SERVER:/tmp/
ssh -p 9011 root@SERVER "bash /tmp/install-release.sh /tmp/relife-release.tar.gz"
```
`install-release.sh` finds the service (`relife-med` or `relife`), backs up `db.json` to
`/root/relife-backups/`, keeps the previous app as `/opt/relife/app.prev-<date>`, and puts it
back automatically if the new version does not start. It prints `INSTALL_OK` on success.
It never deletes old copies; remove `app.prev-*` by hand once the new version is confirmed.

## Moving to a new server
1. On the old server, copy the database: `DATA_DIR/db.json` (see the table above).
2. On the new server run `setup-server.sh` (creates service `relife` and `/var/lib/relife`).
3. Put the database in place before the first start:
   ```bash
   cp db.json /var/lib/relife/db.json
   chown relife:relife /var/lib/relife/db.json && chmod 600 /var/lib/relife/db.json
   ```
4. Build and install a release as described above, then set up HTTPS.
5. Product photos uploaded from the admin panel are stored inside `db.json`, so they move with it.

## Product images
The admin product form accepts: a photo chosen from the device (resized in the browser and stored
in `db.json`), a site path such as `/images/name.jpg`, or a direct `https` link from an allowed
host. Allowed hosts are listed in `IMAGE_HOSTS` in `server/validate.mjs`
(`images.unsplash.com`, `i.ibb.co`, `i.postimg.cc`); the same list feeds the CSP `img-src`.
Any other link is rejected in the form and replaced by the site logo on the server.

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
