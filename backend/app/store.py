"""The admin's data, in one SQLite file (STUDIO_DB, default backend/studio.db).

    apps   one row per managed app: the same shape as an entry in PROJECTS,
           plus `visible` (shown on the public site) and `appleId`
    stats  one row per app, day and source: downloads and proceeds (USD)

On the server the file lives in /var/lib/fidigital, outside the code folder,
so deploys never touch it.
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
            """
        )
        have = {r["slug"] for r in con.execute("SELECT slug FROM apps")}
        for i, app in enumerate(SEED):
            if app["slug"] not in have:
                con.execute(
                    "INSERT INTO apps (slug, position, data) VALUES (?, ?, ?)",
                    (app["slug"], i, json.dumps(app, ensure_ascii=False)),
                )


def list_apps():
    with connect() as con:
        rows = con.execute("SELECT data FROM apps ORDER BY position").fetchall()
    return [json.loads(r["data"]) for r in rows]


def get_app(slug: str):
    with connect() as con:
        row = con.execute("SELECT data FROM apps WHERE slug = ?", (slug,)).fetchone()
    return json.loads(row["data"]) if row else None


def save_app(slug: str, data: dict):
    data = {**data, "slug": slug}
    with connect() as con:
        con.execute("UPDATE apps SET data = ? WHERE slug = ?", (json.dumps(data, ensure_ascii=False), slug))


def put_stats(slug: str, day: str, source: str, downloads: int, proceeds: float):
    with connect() as con:
        con.execute(
            """INSERT INTO stats (slug, day, source, downloads, proceeds) VALUES (?, ?, ?, ?, ?)
               ON CONFLICT (slug, day, source) DO UPDATE SET downloads = excluded.downloads, proceeds = excluded.proceeds""",
            (slug, day, source, downloads, proceeds),
        )


def delete_stats(slug: str, day: str, source: str):
    with connect() as con:
        con.execute("DELETE FROM stats WHERE slug = ? AND day = ? AND source = ?", (slug, day, source))


def stats_since(day: str):
    with connect() as con:
        rows = con.execute(
            "SELECT slug, day, source, downloads, proceeds FROM stats WHERE day >= ? ORDER BY day",
            (day,),
        ).fetchall()
    return [dict(r) for r in rows]


def synced_days(source: str, since: str):
    """Days already fetched from a source (a marker row with slug '*')."""
    with connect() as con:
        rows = con.execute("SELECT day FROM stats WHERE slug = '*' AND source = ? AND day >= ?", (source, since)).fetchall()
    return {r["day"] for r in rows}


def forget_synced(source: str):
    """Make the next sync read every day again (after an app's store ID changes)."""
    with connect() as con:
        con.execute("DELETE FROM stats WHERE slug = '*' AND source = ?", (source,))
