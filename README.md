# fidigital studio

The studio's site: a portfolio of our products (Save & Do, WearWise AI,
SafeTalk, SetPilot, Droplio) with a contact form. English and Azerbaijani.

| Part | Folder | Stack |
|---|---|---|
| Site | `frontend/` | React 18, Vite, TypeScript |
| API + server | `backend/` | Python, FastAPI (serves the API and the built site) |
| Deploy | `deploy/` | systemd + Caddy on the Contabo server |

The products and their texts live in `backend/app/projects.py`; icons in
`frontend/public/projects/`.

## Run locally

```bash
cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000      # API
cd ../frontend && npm install && npm run dev              # site on :5173, /api proxied
```

## Deploy

```bash
./deploy/push.sh            # builds, copies to root@164.68.119.214, restarts
```

Live at https://fidigital.164.68.119.214.sslip.io until the domain is bought.
For the domain: point its A record at 164.68.119.214, replace the host name in
`deploy/server.sh` (and in `/etc/caddy/Caddyfile` on the server), push again.

Contact messages: on the server,
`sudo -u fidigital STUDIO_DB=/var/lib/fidigital/studio.db /opt/fidigital/backend/.venv/bin/python -m app.inbox`
(run from `/opt/fidigital/backend`).
