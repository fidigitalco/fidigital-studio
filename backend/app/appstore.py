"""Daily downloads per app from App Store Connect's Sales and Trends reports.

Needs four environment variables (on the server: /etc/fidigital.env):
    ASC_ISSUER_ID      Users and Access → Integrations → App Store Connect API
    ASC_KEY_ID         the key's ID
    ASC_KEY_FILE       path to its AuthKey_XXXX.p8
    ASC_VENDOR_NUMBER  Payments and Financial Reports, top left

An app is matched by its Apple ID (the number in its App Store link), which
is set per app in the admin. Only first-time downloads are counted (product
types 1, 1F, 1T, F1); updates and re-downloads are not. Proceeds come in many
currencies in these reports, so revenue is entered by hand instead.
"""
import csv
import gzip
import io
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, timedelta

from . import store

SOURCE = "appstore"
DOWNLOAD_TYPES = {"1", "1F", "1T", "F1"}
API = "https://api.appstoreconnect.apple.com/v1/salesReports"


def configured() -> bool:
    return all(os.environ.get(k) for k in ("ASC_ISSUER_ID", "ASC_KEY_ID", "ASC_KEY_FILE", "ASC_VENDOR_NUMBER"))


def _token() -> str:
    import jwt  # PyJWT, only needed once App Store Connect is set up

    with open(os.environ["ASC_KEY_FILE"]) as f:
        key = f.read()
    now = int(time.time())
    return jwt.encode(
        {"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 15 * 60, "aud": "appstoreconnect-v1"},
        key,
        algorithm="ES256",
        headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"},
    )


def _report(day: str, token: str):
    """The day's rows, [] when Apple has no sales that day, None when not out yet."""
    q = urllib.parse.urlencode({
        "filter[frequency]": "DAILY",
        "filter[reportType]": "SALES",
        "filter[reportSubType]": "SUMMARY",
        "filter[vendorNumber]": os.environ["ASC_VENDOR_NUMBER"],
        "filter[reportDate]": day,
        "filter[version]": "1_0",
    })
    req = urllib.request.Request(f"{API}?{q}", headers={"Authorization": f"Bearer {token}", "Accept": "application/a-gzip"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return [] if date.fromisoformat(day) < date.today() - timedelta(days=3) else None
        body = e.read().decode("utf-8", "replace")[:300]
        raise RuntimeError(f"App Store Connect {e.code}: {body}") from None
    text = gzip.decompress(raw).decode("utf-8")
    return list(csv.DictReader(io.StringIO(text), delimiter="\t"))


def sync(days: int = 30) -> dict:
    """Fetch the days not fetched yet; returns how many days were read."""
    if not configured():
        raise RuntimeError("App Store Connect is not set up on the server")
    by_apple_id = {a["appleId"].strip(): a["slug"] for a in store.list_apps() if a.get("appleId", "").strip()}
    today = date.today()
    since = (today - timedelta(days=days)).isoformat()
    done = store.synced_days(SOURCE, since)
    token = _token()
    read = 0
    for n in range(days, 0, -1):
        day = (today - timedelta(days=n)).isoformat()
        if day in done:
            continue
        rows = _report(day, token)
        if rows is None:
            continue
        totals = {slug: 0 for slug in by_apple_id.values()}
        for row in rows:
            slug = by_apple_id.get((row.get("Apple Identifier") or "").strip())
            if slug and (row.get("Product Type Identifier") or "").strip() in DOWNLOAD_TYPES:
                totals[slug] += int(float(row.get("Units") or 0))
        for slug, units in totals.items():
            store.put_stats(slug, day, SOURCE, units, 0)
        store.put_stats("*", day, SOURCE, 0, 0)  # marker: this day is done
        read += 1
    return {"days": read, "apps": len(by_apple_id)}
