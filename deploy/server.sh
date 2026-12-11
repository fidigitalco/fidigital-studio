#!/usr/bin/env bash
# Runs ON the server as root (deploy/push.sh calls it). Safe to run again:
# installs or updates the fidigital site next to what the server already runs.
#   code      /opt/fidigital          (copied by push.sh)
#   service   fidigital.service  → uvicorn on 127.0.0.1:<port in /etc/fidigital.port>
#   Caddy     $HOST_NAME → 127.0.0.1:$PORT, HTTPS on its own
#   data      /var/lib/fidigital/studio.db  (admin edits and stats; deploys never touch it)
#   secrets   /etc/fidigital.env            (ADMIN_PASSWORD, optional ASC_* and <APP>_ADMIN_URL/KEY)
set -euo pipefail
APP=/opt/fidigital
PORT_FILE=/etc/fidigital.port
HOST_NAME=fidigital.164.68.119.214.sslip.io
CADDYFILE=/etc/caddy/Caddyfile

id fidigital >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin fidigital

# The port: the one chosen on the first install, else the first free one
# from 8020 up (the server runs other apps; never take a port in use).
if [ -s "$PORT_FILE" ]; then
  PORT=$(cat "$PORT_FILE")
else
  PORT=""
  for p in $(seq 8020 8099); do
    if ! ss -ltnH "sport = :$p" | grep -q .; then PORT=$p; break; fi
  done
  [ -n "$PORT" ] || { echo "No free port in 8020-8099" >&2; exit 1; }
  echo "$PORT" > "$PORT_FILE"
fi
echo "Port: $PORT"

# The admin password: made once, shown once. Change it by editing the file
# and restarting:  nano /etc/fidigital.env && systemctl restart fidigital
ENV_FILE=/etc/fidigital.env
NEW_PASSWORD=""
if [ ! -s "$ENV_FILE" ]; then
  NEW_PASSWORD=$(openssl rand -base64 18 | tr -d '/+=' | cut -c1-20)
  umask 077
  cat > "$ENV_FILE" <<ENV
ADMIN_PASSWORD=$NEW_PASSWORD
ADMIN_SECRET=$(openssl rand -hex 32)
# App Store Connect statistics (optional). Put the .p8 key at /etc/fidigital/AuthKey.p8
# (chown root:fidigital, chmod 640) and fill these in:
# ASC_ISSUER_ID=
# ASC_KEY_ID=
# ASC_KEY_FILE=/etc/fidigital/AuthKey.p8
# ASC_VENDOR_NUMBER=
# Apps' own servers, for users and usage in the admin (the key is that server's ADMIN_API_KEY):
# VYNTRO_ADMIN_URL=
# VYNTRO_ADMIN_KEY=
ENV
  umask 022
fi
chown root:root "$ENV_FILE"; chmod 600 "$ENV_FILE"

[ -x "$APP/backend/.venv/bin/python" ] || python3 -m venv "$APP/backend/.venv"
"$APP/backend/.venv/bin/pip" install -q --upgrade pip
"$APP/backend/.venv/bin/pip" install -q -r "$APP/backend/requirements.txt"
[ -f "$APP/frontend/dist/index.html" ] || { echo "frontend/dist missing: push.sh builds it" >&2; exit 1; }

cat > /etc/systemd/system/fidigital.service <<UNIT
[Unit]
Description=fidigital site
After=network.target

[Service]
User=fidigital
Group=fidigital
WorkingDirectory=$APP/backend
Environment=STUDIO_DIST=$APP/frontend/dist
Environment=STUDIO_DB=/var/lib/fidigital/studio.db
EnvironmentFile=$ENV_FILE
StateDirectory=fidigital
ExecStart=$APP/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port $PORT --proxy-headers --forwarded-allow-ips 127.0.0.1
Restart=always
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable -q fidigital
systemctl restart fidigital

# Caddy: add the site once, validate before reloading, keep a backup.
if ! grep -q "$HOST_NAME" "$CADDYFILE"; then
  cp "$CADDYFILE" "$CADDYFILE.bak.$(date +%Y%m%d%H%M%S)"
  printf '\n%s {\n\tencode zstd gzip\n\treverse_proxy 127.0.0.1:%s\n}\n' "$HOST_NAME" "$PORT" >> "$CADDYFILE"
  caddy validate --config "$CADDYFILE" --adapter caddyfile >/dev/null
  systemctl reload caddy
fi

for i in $(seq 1 20); do curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null && break; sleep 0.5; done
curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null && echo "OK → https://$HOST_NAME  (admin: https://$HOST_NAME/admin)"
if [ -n "$NEW_PASSWORD" ]; then
  echo
  echo "Admin password (shown once, kept in $ENV_FILE): $NEW_PASSWORD"
fi
