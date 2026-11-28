"""fidigital studio: the API and the built site, in one process.

    GET  /api/health
    GET  /api/projects?lang=en|az
    POST /api/contact          {name, email, message, project?}
    everything else            the React app (frontend/dist), SPA fallback

Contact messages go to SQLite (STUDIO_DB, default backend/studio.db). Read
them with `python -m app.inbox`.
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

from .projects import for_lang

ROOT = Path(__file__).resolve().parents[2]
DIST = Path(os.environ.get("STUDIO_DIST", ROOT / "frontend" / "dist"))
DB = Path(os.environ.get("STUDIO_DB", ROOT / "backend" / "studio.db"))
EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

app = FastAPI(title="fidigital studio", docs_url=None, redoc_url=None, openapi_url=None)


def db():
    con = sqlite3.connect(DB)
    con.execute(
        "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, created REAL, name TEXT,"
        " email TEXT, project TEXT, message TEXT, ip TEXT)"
    )
    return con


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/projects")
def projects(lang: str = "en"):
    return {"projects": for_lang(lang)}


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
    if path.startswith("api/"):
        raise HTTPException(404)
    f = (DIST / path).resolve()
    if path and f.is_file() and DIST.resolve() in f.parents:
        return FileResponse(f)
    index = DIST / "index.html"
    if not index.is_file():
        raise HTTPException(503, "site not built: run npm run build in frontend/")
    return FileResponse(index)
