#!/usr/bin/env bash
# Installs an uploaded release archive (dist/ + server/). Run as root.
set -euo pipefail
ARCHIVE="${1:-/tmp/relife-release.tar.gz}"

rm -rf /opt/relife/app.new
mkdir -p /opt/relife/app.new
tar -xzf "$ARCHIVE" -C /opt/relife/app.new
# server/node_modules is shipped inside the archive (server may lack npm registry access)
test -f /opt/relife/app.new/server/node_modules/express/package.json
chown -R root:root /opt/relife/app.new
chmod -R a+rX /opt/relife/app.new

rm -rf /opt/relife/app.old
[ -d /opt/relife/app ] && mv /opt/relife/app /opt/relife/app.old
mv /opt/relife/app.new /opt/relife/app
systemctl restart relife
sleep 2
systemctl is-active relife
curl -fsS http://127.0.0.1:3001/api/health
rm -f "$ARCHIVE"
echo
echo "INSTALL_OK"
