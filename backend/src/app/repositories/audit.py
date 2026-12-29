"""Append-only, event log with one hash chain per paper. Never write identity values into it."""
from datetime import datetime, timezone

from app.core.security import sha256
from app.infrastructure.database import lock, recruitment


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def record(campaign_id: str, actor: str, action: str, detail: str = "") -> None:
    with lock:
        last = recruitment.execute("SELECT hash FROM audit WHERE campaign_id=? ORDER BY seq DESC LIMIT 1", (campaign_id,)).fetchone()
        prev, at = (last["hash"] if last else "0" * 64), now()
        digest = sha256([prev, at, campaign_id, actor, action, detail])
        recruitment.execute(
            "INSERT INTO audit(at,campaign_id,actor,action,detail,prev,hash) VALUES(?,?,?,?,?,?,?)",
            (at, campaign_id, actor, action, detail, prev, digest),
        )


def entries(campaign_id: str) -> list[dict]:
    with lock:
        rows = recruitment.execute("SELECT * FROM audit WHERE campaign_id=? ORDER BY seq DESC", (campaign_id,)).fetchall()
    return [dict(r) for r in rows]


def verify_chain(campaign_id: str) -> bool:
    with lock:
        rows = recruitment.execute("SELECT * FROM audit WHERE campaign_id=? ORDER BY seq", (campaign_id,)).fetchall()
    prev = "0" * 64
    for r in rows:
        if r["prev"] != prev or r["hash"] != sha256([prev, r["at"], r["campaign_id"], r["actor"], r["action"], r["detail"]]):
            return False
        prev = r["hash"]
    return True


def clear(campaign_id: str) -> None:
    """Simulation reset only."""
    with lock:
        recruitment.execute("DELETE FROM audit WHERE campaign_id=?", (campaign_id,))
