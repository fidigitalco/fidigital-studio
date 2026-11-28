# fidigital

One link for all fidigital products: Apps and Games in separate tabs
(`#apps`, `#games`), each with what it does and where to download it.
English and Azerbaijani.

| Part | Folder | Stack |
|---|---|---|
| Site | `frontend/` | React 18, Vite, TypeScript |
| API + server | `backend/` | Python, FastAPI (serves the API and the built site) |
| Deploy | `deploy/` | systemd + Caddy on the Contabo server |

The products and their texts live in `backend/app/projects.py`; icons in
`frontend/public/projects/`. A product goes under a tab by its `group`
(`apps` or `games`); store links only once it is published.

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
