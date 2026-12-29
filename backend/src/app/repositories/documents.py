"""Persistence for recruitment records, stored as one JSON body per row."""
import json

from app.core.exceptions import NotFound
from app.infrastructure.database import lock, recruitment

TABLES = {"campaigns", "applications", "checkpoints", "cases", "disclosures", "runs"}


class Documents:
    def __init__(self, table: str, label: str):
        assert table in TABLES
        self.table, self.label = table, label

    def find(self, id: str) -> dict | None:
        with lock:
            row = recruitment.execute(f"SELECT body FROM {self.table} WHERE id=?", (id,)).fetchone()
        return json.loads(row["body"]) if row else None

    def get(self, id: str) -> dict:
        doc = self.find(id)
        if doc is None:
            raise NotFound(f"{self.label} not found.")
        return doc

    def list(self, parent: str | None = None) -> list[dict]:
        where, args = ("WHERE parent=?", (parent,)) if parent is not None else ("", ())
        with lock:
            rows = recruitment.execute(f"SELECT body FROM {self.table} {where} ORDER BY rowid", args).fetchall()
        return [json.loads(r["body"]) for r in rows]

    def save(self, id: str, parent: str, body: dict) -> dict:
        with lock:
            recruitment.execute(
                f"INSERT INTO {self.table}(id,parent,body) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body",
                (id, parent, json.dumps(body, ensure_ascii=False)),
            )
        return body

    def delete(self, id: str) -> None:
        with lock:
            recruitment.execute(f"DELETE FROM {self.table} WHERE id=?", (id,))

    def delete_children(self, parent: str) -> None:
        with lock:
            recruitment.execute(f"DELETE FROM {self.table} WHERE parent=?", (parent,))


campaigns = Documents("campaigns", "Paper")
applications = Documents("applications", "Booklet")
checkpoints = Documents("checkpoints", "Checkpoint")
cases = Documents("cases", "Case")
disclosures = Documents("disclosures", "Disclosure")
runs = Documents("runs", "Run")
