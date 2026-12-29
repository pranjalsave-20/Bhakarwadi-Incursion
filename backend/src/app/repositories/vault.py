"""The only module that reads or writes identities."""
import json

from app.core.exceptions import NotFound
from app.infrastructure.database import lock, vault


def put(subject: str, identity: dict) -> None:
    with lock:
        vault.execute("INSERT OR REPLACE INTO identities VALUES(?,?)", (subject, json.dumps(identity, ensure_ascii=False)))


def find(subject: str) -> dict | None:
    try:
        return get(subject)
    except NotFound:
        return None


def get(subject: str) -> dict:
    with lock:
        row = vault.execute("SELECT body FROM identities WHERE subject=?", (subject,)).fetchone()
    if not row:
        raise NotFound("Identity not found.")
    return json.loads(row["body"])
