#!/usr/bin/env bash
# One-time server provisioning for Ubuntu 24.04. Run as root.
set -euo pipefail
DOMAIN="${DOMAIN:-relifemedic.com}"
SSH_PORT="${SSH_PORT:-9011}"

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y ca-certificates curl gnupg nginx ufw

if ! command -v node >/dev/null; then
  # Ubuntu 24.04 ships Node 18, which the server supports; NodeSource may be unreachable.
  apt-get install -y nodejs
fi

id relife >/dev/null 2>&1 || useradd --system --create-home --home-dir /opt/relife --shell /usr/sbin/nologin relife
mkdir -p /opt/relife/app /var/lib/relife
chown -R relife:relife /var/lib/relife
chmod 700 /var/lib/relife

cat > /etc/systemd/system/relife.service <<'EOF'
[Unit]
Description=Relife med web server
After=network.target

[Service]
Type=simple
User=relife
Group=relife
WorkingDirectory=/opt/relife/app/server
Environment=NODE_ENV=production
Environment=PORT=3001
Environment=HOST=127.0.0.1
Environment=DATA_DIR=/var/lib/relife
Environment=STATIC_DIR=/opt/relife/app/dist
ExecStart=/usr/bin/node index.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/lib/relife
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/nginx/sites-available/relife <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} www.${DOMAIN} _;
    server_tokens off;
    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
EOF
ln -sf /etc/nginx/sites-available/relife /etc/nginx/sites-enabled/relife
rm -f /etc/nginx/sites-enabled/default
sed -i 's/# server_tokens off;/server_tokens off;/' /etc/nginx/nginx.conf
nginx -t
systemctl enable --now nginx
systemctl reload nginx

ufw allow "${SSH_PORT}/tcp"
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

systemctl daemon-reload
systemctl enable relife
echo "SETUP_OK"
