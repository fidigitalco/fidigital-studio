"""The apps' own servers, read through this backend so their admin keys stay here.

An app is connected when both of its variables are set (on the server, in
/etc/fidigital.env):
    VYNTRO_ADMIN_URL=https://api.vyntro.app     (the app server's base URL)
    VYNTRO_ADMIN_KEY=...                        (that server's ADMIN_API_KEY)

Only the paths listed per app are passed on, so the panel cannot be used to
reach anything else on those servers.
"""
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request

# slug → (base path on the app server, [(method, path regex)])
ROUTES = {
    "vyntro": ("/v1/admin/", [
        ("GET", r"overview"),
        ("GET", r"users"),
        ("GET", r"users/[A-Za-z0-9-]{1,64}"),
        ("GET", r"shop"),
        ("PATCH", r"shop/[A-Za-z0-9_.-]{1,64}"),
    ]),
}


def _env(slug: str, name: str) -> str:
    return os.environ.get(f"{slug.upper()}_ADMIN_{name}", "").strip()


def connected() -> list[str]:
    return [s for s in ROUTES if _env(s, "URL") and _env(s, "KEY")]


class RemoteError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status


def call(slug: str, method: str, path: str, query: dict[str, str], body: bytes | None):
    if slug not in connected():
        raise RemoteError(404, "not connected")
    base_path, allowed = ROUTES[slug]
    if not any(m == method and re.fullmatch(rx, path) for m, rx in allowed):
        raise RemoteError(404, "not allowed")
    url = _env(slug, "URL").rstrip("/") + base_path + path
    if query:
        url += "?" + urllib.parse.urlencode(query)
    headers = {"X-Admin-Key": _env(slug, "KEY"), "Accept": "application/json"}
    if body is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        raise RemoteError(e.code if e.code in (400, 404, 422) else 502, f"{slug} server answered {e.code}") from None
    except (urllib.error.URLError, TimeoutError) as e:
        raise RemoteError(502, f"{slug} server is unreachable: {getattr(e, 'reason', e)}") from None
