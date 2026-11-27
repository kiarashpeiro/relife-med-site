#!/usr/bin/env bash
# Installs an uploaded release archive (dist/ + server/). Run as root.
# Usage: bash install-release.sh [/tmp/relife-release.tar.gz]
#
# The systemd service is detected automatically (relife-med or relife).
# Override with: SERVICE=<name> bash install-release.sh ...
# Nothing is changed unless the service and the archive are both valid.
# The previous app folder is kept (never deleted) and restored if the new one fails.
set -euo pipefail
ARCHIVE="${1:-/tmp/relife-release.tar.gz}"
APP_ROOT="${APP_ROOT:-/opt/relife}"
BACKUP_DIR="${BACKUP_DIR:-/root/relife-backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"

# 1) Find the service before touching anything.
SERVICE="${SERVICE:-}"
if [ -z "$SERVICE" ]; then
  for s in relife-med relife; do
    if systemctl cat "$s.service" >/dev/null 2>&1; then SERVICE="$s"; break; fi
  done
fi
if [ -z "$SERVICE" ] || ! systemctl cat "$SERVICE.service" >/dev/null 2>&1; then
  echo "ERROR: systemd service not found (tried: ${SERVICE:-relife-med, relife})."
  echo "Nothing was changed. Run: systemctl list-units --type=service | grep -i relife"
  echo "then: SERVICE=<name> bash $0 $ARCHIVE"
  exit 1
fi
echo "Service: $SERVICE"

# 2) Read the data folder and port from the service itself.
UNIT_ENV="$(systemctl show "$SERVICE" -p Environment --value 2>/dev/null || true)"
DATA_DIR="$(printf '%s\n' "$UNIT_ENV" | tr ' ' '\n' | sed -n 's/^DATA_DIR=//p' | head -n1)"
PORT="$(printf '%s\n' "$UNIT_ENV" | tr ' ' '\n' | sed -n 's/^PORT=//p' | head -n1)"
PORT="${PORT:-3001}"

# 3) Check the archive, then unpack and check the new release.
[ -f "$ARCHIVE" ] || { echo "ERROR: archive not found: $ARCHIVE. Nothing was changed."; exit 1; }
rm -rf "$APP_ROOT/app.new"
mkdir -p "$APP_ROOT/app.new"
tar -xzf "$ARCHIVE" -C "$APP_ROOT/app.new"
# server/node_modules is shipped inside the archive (the server may lack npm registry access)
for f in server/index.mjs server/seed.json server/node_modules/express/package.json dist/index.html; do
  if [ ! -f "$APP_ROOT/app.new/$f" ]; then
    echo "ERROR: archive is missing $f. Nothing was changed."
    rm -rf "$APP_ROOT/app.new"
    exit 1
  fi
done
chown -R root:root "$APP_ROOT/app.new"
chmod -R a+rX "$APP_ROOT/app.new"

# 4) Back up the database (it lives outside the app folder and is not replaced).
if [ -n "$DATA_DIR" ] && [ -f "$DATA_DIR/db.json" ]; then
  mkdir -p "$BACKUP_DIR"
  cp -a "$DATA_DIR/db.json" "$BACKUP_DIR/db-$STAMP.json"
  echo "Database backup: $BACKUP_DIR/db-$STAMP.json"
else
  echo "WARNING: no db.json found (DATA_DIR='${DATA_DIR:-unknown}'). No database backup made."
fi

# 5) Swap. The previous version is kept under a dated name.
PREV=""
if [ -d "$APP_ROOT/app" ]; then
  PREV="$APP_ROOT/app.prev-$STAMP"
  mv "$APP_ROOT/app" "$PREV"
fi
mv "$APP_ROOT/app.new" "$APP_ROOT/app"

# 6) Restart and check; roll back if the new version does not come up.
ok=1
systemctl restart "$SERVICE" || ok=0
if [ "$ok" = 1 ]; then
  sleep 3
  systemctl is-active --quiet "$SERVICE" || ok=0
  curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null || ok=0
fi
if [ "$ok" != 1 ]; then
  echo "ERROR: the new version did not start."
  if [ -n "$PREV" ]; then
    mv "$APP_ROOT/app" "$APP_ROOT/app.failed-$STAMP"
    mv "$PREV" "$APP_ROOT/app"
    systemctl restart "$SERVICE" || true
    echo "Rolled back to the previous version. Failed copy: $APP_ROOT/app.failed-$STAMP"
  fi
  echo "See: journalctl -u $SERVICE -n 50 --no-pager"
  exit 1
fi

echo "Previous version kept at: ${PREV:-none}"
echo "Old copies (app.prev-*, app.old) are never deleted by this script; remove them by hand when sure."
echo "INSTALL_OK"
