"""/api/admin: sign in with ADMIN_PASSWORD, edit the six managed apps, see stats.

The session is an HttpOnly cookie holding an expiry signed with HMAC; there is
one admin and no user table. Without ADMIN_PASSWORD set, sign-in is refused.
"""
import hashlib
import hmac
import os
import time
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from . import appstore, remote, store

router = APIRouter(prefix="/api/admin")
COOKIE = "fidigital_admin"
TTL = 14 * 24 * 3600
STATUSES = {"live", "beta", "building"}
GROUPS = {"apps", "games"}


def _password() -> str:
    return os.environ.get("ADMIN_PASSWORD", "")


def _key() -> bytes:
    secret = os.environ.get("ADMIN_SECRET") or _password()
    return hashlib.sha256(f"fidigital-admin:{secret}".encode()).digest()


def _sign(exp: int) -> str:
    mac = hmac.new(_key(), str(exp).encode(), hashlib.sha256).hexdigest()
    return f"{exp}.{mac}"


def _valid(token: str | None) -> bool:
    if not token or not _password() or "." not in token:
        return False
    exp, _, mac = token.partition(".")
    if not exp.isdigit() or int(exp) < time.time():
        return False
    return hmac.compare_digest(_sign(int(exp)), token)


def require_admin(request: Request):
    if not _valid(request.cookies.get(COOKIE)):
        raise HTTPException(401, "sign in")


class Login(BaseModel):
    password: str = Field(max_length=200)


@router.post("/login")
def login(body: Login, request: Request, response: Response):
    if not _password() or not hmac.compare_digest(body.password.encode(), _password().encode()):
        time.sleep(1)  # slows down guessing
        raise HTTPException(401, "wrong password")
    exp = int(time.time()) + TTL
    response.set_cookie(
        COOKIE, _sign(exp), max_age=TTL, httponly=True, samesite="strict",
        secure=request.url.scheme == "https", path="/api/admin",
    )
    return {"ok": True}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE, path="/api/admin")
    return {"ok": True}


@router.get("/me", dependencies=[Depends(require_admin)])
def me():
    return {"ok": True, "appstore": appstore.configured(), "connected": remote.connected()}


@router.get("/apps", dependencies=[Depends(require_admin)])
def apps():
    return {"apps": store.list_apps()}


class Texts(BaseModel):
    category: str = Field("", max_length=120)
    statusLine: str = Field("", max_length=200)
    tagline: str = Field("", max_length=200)
    summary: str = Field("", max_length=600)
    body: str = Field("", max_length=3000)
    features: list[str] = Field(default_factory=list, max_length=20)


class Links(BaseModel):
    web: str = Field("", max_length=300)
    appStore: str = Field("", max_length=300)
    googlePlay: str = Field("", max_length=300)


class AppIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    color: str = Field(pattern=r"^#[0-9A-Fa-f]{6}$")
    group: str
    status: str
    visible: bool
    appleId: str = Field("", pattern=r"^\d*$", max_length=20)
    playId: str = Field("", max_length=200)
    platforms: list[str] = Field(default_factory=list, max_length=10)
    stack: list[str] = Field(default_factory=list, max_length=20)
    links: Links
    en: Texts
    az: Texts


def _clean_link(url: str) -> str:
    url = url.strip()
    if url and not url.startswith("https://"):
        raise HTTPException(422, "links must start with https://")
    return url


@router.put("/apps/{slug}", dependencies=[Depends(require_admin)])
def save(slug: str, body: AppIn):
    old = store.get_app(slug)
    if not old:
        raise HTTPException(404)
    if body.status not in STATUSES or body.group not in GROUPS:
        raise HTTPException(422, "bad status or group")
    data = body.model_dump()
    data["links"] = {k: _clean_link(v) for k, v in data["links"].items() if v.strip()}
    for lang in ("en", "az"):
        data[lang]["features"] = [f.strip() for f in data[lang]["features"] if f.strip()]
    data["platforms"] = [x.strip() for x in data["platforms"] if x.strip()]
    data["stack"] = [x.strip() for x in data["stack"] if x.strip()]
    data["icon"] = old["icon"]
    store.save_app(slug, data)
    if data["appleId"] != old.get("appleId", ""):
        store.forget_synced(appstore.SOURCE)
    return {"app": store.get_app(slug)}


@router.get("/stats", dependencies=[Depends(require_admin)])
def stats(days: int = 30):
    days = max(7, min(days, 365))
    since = (date.today() - timedelta(days=days)).isoformat()
    rows = [r for r in store.stats_since(since) if r["slug"] != "*"]
    return {"since": since, "rows": rows, "appstore": appstore.configured()}


class Manual(BaseModel):
    day: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    downloads: int = Field(0, ge=0, le=10_000_000)
    proceeds: float = Field(0, ge=0, le=100_000_000)


@router.put("/stats/{slug}", dependencies=[Depends(require_admin)])
def put_manual(slug: str, body: Manual):
    if not store.get_app(slug):
        raise HTTPException(404)
    store.put_stats(slug, body.day, "manual", body.downloads, body.proceeds)
    return {"ok": True}


@router.delete("/stats/{slug}/{day}", dependencies=[Depends(require_admin)])
def delete_manual(slug: str, day: str):
    store.delete_stats(slug, day, "manual")
    return {"ok": True}


@router.post("/sync", dependencies=[Depends(require_admin)])
def sync():
    try:
        return appstore.sync()
    except RuntimeError as e:
        raise HTTPException(502, str(e)) from None


# The apps' own servers (remote.py): /api/admin/remote/vyntro/users?page=2 → their /v1/admin/users
@router.api_route("/remote/{slug}/{path:path}", methods=["GET", "PATCH"], dependencies=[Depends(require_admin)])
async def remote_call(slug: str, path: str, request: Request):
    body = await request.body() if request.method == "PATCH" else None
    if body is not None and len(body) > 10_000:
        raise HTTPException(413)
    query = {k: v for k, v in request.query_params.items()}
    try:
        return await run_in_threadpool(remote.call, slug, request.method, path, query, body)
    except remote.RemoteError as e:
        raise HTTPException(e.status, str(e)) from None
