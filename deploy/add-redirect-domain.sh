#!/usr/bin/env bash
# Redirects an extra domain (and its www) to the main site over HTTP and HTTPS.
# Usage: bash add-redirect-domain.sh relifemedic.org
# Expects /tmp/fullchain.pem and /tmp/privkey.pem for that domain (optional on rerun). Run as root.
set -euo pipefail
ALIAS="$1"
MAIN="${MAIN_DOMAIN:-relifemedic.com}"
SSL_DIR="/etc/ssl/relife-${ALIAS}"

mkdir -p "$SSL_DIR"
[ -f /tmp/fullchain.pem ] && install -m 644 /tmp/fullchain.pem "$SSL_DIR/fullchain.pem"
[ -f /tmp/privkey.pem ] && install -m 600 /tmp/privkey.pem "$SSL_DIR/privkey.pem"
rm -f /tmp/fullchain.pem /tmp/privkey.pem

cat > "/etc/nginx/sites-available/alias-${ALIAS}" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${ALIAS} www.${ALIAS};
    server_tokens off;
    return 301 https://${MAIN}\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name ${ALIAS} www.${ALIAS};
    server_tokens off;
    ssl_certificate ${SSL_DIR}/fullchain.pem;
    ssl_certificate_key ${SSL_DIR}/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    return 301 https://${MAIN}\$request_uri;
}
EOF
ln -sf "/etc/nginx/sites-available/alias-${ALIAS}" "/etc/nginx/sites-enabled/alias-${ALIAS}"
nginx -t
systemctl reload nginx
echo "ALIAS_OK ${ALIAS}"
