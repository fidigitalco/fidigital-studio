"""Print the contact form's messages, newest first: python -m app.inbox [N]"""
import sys
import time
from contextlib import closing

from .main import db


def main():
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 20
    with closing(db()) as con:
        rows = con.execute(
            "SELECT created, name, email, project, message FROM messages ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    if not rows:
        print("No messages yet.")
    for created, name, email, project, message in rows:
        when = time.strftime("%Y-%m-%d %H:%M", time.localtime(created))
        print(f"— {when}  {name} <{email}>" + (f"  [{project}]" if project else ""))
        print(f"  {message}\n")


if __name__ == "__main__":
    main()
