#!/usr/bin/env bash
# From your Mac: build the site, copy it to the server, install/restart it.
#   ./deploy/push.sh                 (root@164.68.119.214)
#   ./deploy/push.sh user@host
# Asks for the server password once (one shared SSH connection).
set -euo pipefail
TARGET=${1:-root@164.68.119.214}
cd "$(dirname "$0")/.."
(cd frontend && npm ci --silent && npm run build)
SOCK="/tmp/fidigital-ssh-$$"
SSH=(ssh -o ControlMaster=auto -o ControlPath="$SOCK" -o ControlPersist=120)
trap '"${SSH[@]}" -O exit "$TARGET" 2>/dev/null || true' EXIT
"${SSH[@]}" "$TARGET" 'mkdir -p /opt/fidigital'
rsync -az --delete -e "${SSH[*]}" \
  --exclude node_modules --exclude .venv --exclude '*.db' --exclude .git --exclude __pycache__ \
  ./ "$TARGET:/opt/fidigital/"
"${SSH[@]}" "$TARGET" 'bash /opt/fidigital/deploy/server.sh'
