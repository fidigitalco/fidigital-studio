#!/usr/bin/env bash
# Runs ON the server as root (deploy/push.sh calls it). Safe to run again:
# installs or updates the fidigital site next to what the server already runs.
#   code      /opt/fidigital          (copied by push.sh)
#   data      /var/lib/fidigital/studio.db   (contact messages)
#   service   fidigital.service  → uvicorn on 127.0.0.1:<port in /etc/fidigital.port>
#   Caddy     $HOST_NAME → 127.0.0.1:$PORT, HTTPS on its own
set -euo pipefail
APP=/opt/fidigital
PORT_FILE=/etc/fidigital.port
HOST_NAME=fidigital.164.68.119.214.sslip.io
CADDYFILE=/etc/caddy/Caddyfile

id fidigital >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin fidigital
mkdir -p /var/lib/fidigital && chown fidigital:fidigital /var/lib/fidigital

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

[ -x "$APP/backend/.venv/bin/python" ] || python3 -m venv "$APP/backend/.venv"
"$APP/backend/.venv/bin/pip" install -q --upgrade pip
"$APP/backend/.venv/bin/pip" install -q -r "$APP/backend/requirements.txt"
[ -f "$APP/frontend/dist/index.html" ] || { echo "frontend/dist missing: push.sh builds it" >&2; exit 1; }

cat > /etc/systemd/system/fidigital.service <<UNIT
[Unit]
Description=fidigital studio site
After=network.target

[Service]
User=fidigital
Group=fidigital
WorkingDirectory=$APP/backend
Environment=STUDIO_DB=/var/lib/fidigital/studio.db
Environment=STUDIO_DIST=$APP/frontend/dist
ExecStart=$APP/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port $PORT --proxy-headers --forwarded-allow-ips 127.0.0.1
Restart=always
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/fidigital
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
curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null && echo "OK → https://$HOST_NAME"
