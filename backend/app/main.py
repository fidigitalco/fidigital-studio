"""fidigital: the API and the built site, in one process.

    GET  /api/health
    GET  /api/projects?lang=en|az
    everything else            the React app (frontend/dist), SPA fallback
"""
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .projects import for_lang

ROOT = Path(__file__).resolve().parents[2]
DIST = Path(os.environ.get("STUDIO_DIST", ROOT / "frontend" / "dist"))

app = FastAPI(title="fidigital", docs_url=None, redoc_url=None, openapi_url=None)


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/projects")
def projects(lang: str = "en"):
    return {"projects": for_lang(lang)}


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
