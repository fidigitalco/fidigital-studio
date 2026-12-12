"""fidigital: the API and the built site, in one process.

    GET  /api/health
    GET  /api/projects?lang=en|az
    POST /api/contact          {name, email, message, project?}  (read: python -m app.inbox)
    everything else            the React app (frontend/dist), SPA fallback
"""
import os
import re
import sqlite3
import time
from collections import deque
from contextlib import closing
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import store
from .managed import MANAGED
from .projects import PROJECTS

ROOT = Path(__file__).resolve().parents[2]
DIST = Path(os.environ.get("STUDIO_DIST", ROOT / "frontend" / "dist"))

app = FastAPI(title="fidigital", docs_url=None, redoc_url=None, openapi_url=None)
store.init()
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def db():
    con = sqlite3.connect(store.DB_PATH)
    con.execute(
        "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, created REAL, name TEXT,"
        " email TEXT, project TEXT, message TEXT, ip TEXT)"
    )
    return con


def site_projects(lang: str):
    """PROJECTS, with the apps in managed.py taken from the database: a stored
    entry replaces the one in PROJECTS, new ones go after, hidden ones go."""
    lang = "az" if lang == "az" else "en"
    managed = {a["slug"]: a for a in store.list_apps()}
    entries = [managed.get(p["slug"], p) for p in PROJECTS]
    entries += [a for slug, a in managed.items() if slug not in {p["slug"] for p in PROJECTS}]
    out = []
    for p in entries:
        if p["slug"] in MANAGED and not p.get("visible"):
            continue
        item = {k: v for k, v in p.items() if k not in ("en", "az", "visible", "appleId", "playId")}
        item.update(p[lang])
        out.append(item)
    return out


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/projects")
def projects(lang: str = "en"):
    return {"projects": site_projects(lang)}


class Contact(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=5, max_length=4000)
    project: str = Field(default="", max_length=60)
    website: str = Field(default="", max_length=200)   # honeypot: people leave it empty


# A few messages a minute per address is plenty for a contact form.
_recent: dict[str, deque] = {}


def _client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    return (fwd.split(",")[0].strip() or (request.client.host if request.client else "")) or "?"


@app.post("/api/contact")
def contact(body: Contact, request: Request):
    if body.website:
        return {"ok": True}                      # a bot filled the hidden field
    if not EMAIL.match(body.email.strip()):
        raise HTTPException(400, "email")
    ip = _client_ip(request)
    now = time.time()
    q = _recent.setdefault(ip, deque())
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= 3:
        raise HTTPException(429, "slow down")
    q.append(now)
    with closing(db()) as con, con:
        con.execute(
            "INSERT INTO messages (created, name, email, project, message, ip) VALUES (?,?,?,?,?,?)",
            (now, body.name.strip(), body.email.strip(), body.project.strip(), body.message.strip(), ip),
        )
    return {"ok": True}


# The site itself. Assets by path; any other GET gets index.html (client routes).
if (DIST / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")


@app.get("/{path:path}", include_in_schema=False)
def site(path: str):
    # The admin panel was removed: its address is gone, not the home page.
    if path.startswith("api/") or path.rstrip("/") == "admin":
        raise HTTPException(404)
    f = (DIST / path).resolve()
    if path and f.is_file() and DIST.resolve() in f.parents:
        return FileResponse(f)
    index = DIST / "index.html"
    if not index.is_file():
        raise HTTPException(503, "site not built: run npm run build in frontend/")
    return FileResponse(index)
