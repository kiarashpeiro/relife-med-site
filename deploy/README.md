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
After the domain's A record points to the server:
```bash
apt-get install -y certbot python3-certbot-nginx
certbot --nginx -d relifemedic.com -d www.relifemedic.com --redirect -m you@example.com --agree-tos -n
```

## Backup
Copy `/var/lib/relife/db.json`.
