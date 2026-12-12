"""The site's app entries kept in one SQLite file (STUDIO_DB, default backend/studio.db).

    apps   one row per app in managed.py: the same shape as an entry in PROJECTS,
           plus `visible` (shown on the public site)
    stats  left from the removed admin panel; nothing reads it

On the server the file lives in /var/lib/fidigital, outside the code folder,
so deploys never touch it. It holds what was edited in the old admin panel
(store links, texts, which apps are shown), so the site keeps showing that.
There is no admin panel any more: change an entry here with a one-time
migration in MIGRATIONS below.
"""
import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from .managed import SEED

DB_PATH = Path(os.environ.get("STUDIO_DB", Path(__file__).resolve().parents[1] / "studio.db"))


@contextmanager
def connect():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    try:
        yield con
        con.commit()
    finally:
        con.close()


def init():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with connect() as con:
        con.executescript(
            """
            CREATE TABLE IF NOT EXISTS apps (
                slug TEXT PRIMARY KEY,
                position INTEGER NOT NULL,
                data TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS stats (
                slug TEXT NOT NULL,
                day TEXT NOT NULL,
                source TEXT NOT NULL,
                downloads INTEGER NOT NULL DEFAULT 0,
                proceeds REAL NOT NULL DEFAULT 0,
                PRIMARY KEY (slug, day, source)
            );
            CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY);
            """
        )
        have = {r["slug"] for r in con.execute("SELECT slug FROM apps")}
        for i, app in enumerate(SEED):
            if app["slug"] not in have:
                con.execute(
                    "INSERT INTO apps (slug, position, data) VALUES (?, ?, ?)",
                    (app["slug"], i, json.dumps(app, ensure_ascii=False)),
                )
        _migrate(con)


def _show(con, slug: str):
    row = con.execute("SELECT data FROM apps WHERE slug = ?", (slug,)).fetchone()
    if row:
        data = {**json.loads(row["data"]), "visible": True}
        con.execute("UPDATE apps SET data = ? WHERE slug = ?", (json.dumps(data, ensure_ascii=False), slug))


def _published(con, slug: str, links: dict, status_line: dict):
    """Mark an app as out in the stores. Links already stored are kept: only
    missing ones are added."""
    row = con.execute("SELECT data FROM apps WHERE slug = ?", (slug,)).fetchone()
    if not row:
        return
    data = json.loads(row["data"])
    data["links"] = {**links, **{k: v for k, v in data.get("links", {}).items() if v}}
    data["status"] = "live"
    for lang, line in status_line.items():
        data.setdefault(lang, {})["statusLine"] = line
    con.execute("UPDATE apps SET data = ? WHERE slug = ?", (json.dumps(data, ensure_ascii=False), slug))


# One-time changes to data already in the database. Each runs once, on the
# first start after a deploy, and is never repeated.
MIGRATIONS = [
    ("2026-12-show-foltiva", lambda con: _show(con, "foltiva")),
    ("2026-12-show-devpulse", lambda con: _show(con, "devpulse")),
    (
        "2026-12-jellypebble-in-stores",
        lambda con: _published(
            con,
            "jellypebble",
            {"googlePlay": "https://play.google.com/store/apps/details?id=com.fidigital.jellypebble"},
            {"en": "On the App Store and Google Play", "az": "App Store və Google Play-də"},
        ),
    ),
    (
        "2026-12-droplio-on-google-play",
        lambda con: _published(
            con,
            "droplio",
            {"googlePlay": "https://play.google.com/store/apps/details?id=com.droplio.game"},
            {"en": "On Google Play, coming to the App Store", "az": "Google Play-də, tezliklə App Store-da"},
        ),
    ),
    (
        "2026-12-jellypebble-on-app-store",
        lambda con: _published(
            con,
            "jellypebble",
            {"appStore": "https://apps.apple.com/app/id6839735489"},
            {"en": "On the App Store and Google Play", "az": "App Store və Google Play-də"},
        ),
    ),
]


def _migrate(con):
    done = {r["name"] for r in con.execute("SELECT name FROM migrations")}
    for name, run in MIGRATIONS:
        if name not in done:
            run(con)
            con.execute("INSERT INTO migrations (name) VALUES (?)", (name,))


def list_apps():
    with connect() as con:
        rows = con.execute("SELECT data FROM apps ORDER BY position").fetchall()
    return [json.loads(r["data"]) for r in rows]

