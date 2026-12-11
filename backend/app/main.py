"""fidigital: the API and the built site, in one process.

    GET  /api/health
    GET  /api/projects?lang=en|az
    /api/admin/...             the admin panel's API (admin.py)
    everything else            the React app (frontend/dist), SPA fallback
"""
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import store
from .admin import router as admin_router
from .managed import MANAGED
from .projects import PROJECTS

ROOT = Path(__file__).resolve().parents[2]
DIST = Path(os.environ.get("STUDIO_DIST", ROOT / "frontend" / "dist"))

app = FastAPI(title="fidigital", docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(admin_router)
store.init()


def site_projects(lang: str):
    """PROJECTS, with the admin-managed apps taken from the database: an app
    edited in /admin replaces its entry, new ones go after, hidden ones go."""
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
