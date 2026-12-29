"""People who can sign in, their companies, sessions and invitations. Lives in the vault file."""
import json

from app.infrastructure.database import lock, vault


def _one(sql: str, *args) -> dict | None:
    with lock:
        row = vault.execute(sql, args).fetchone()
    return dict(row) if row else None


def _all(sql: str, *args) -> list[dict]:
    with lock:
        return [dict(r) for r in vault.execute(sql, args).fetchall()]


def _run(sql: str, *args) -> int:
    with lock:
        return vault.execute(sql, args).rowcount


def user(uid: str) -> dict | None:
    return _one("SELECT * FROM users WHERE id=?", uid)


def user_by_email(email: str) -> dict | None:
    return _one("SELECT * FROM users WHERE email=?", email.lower())


def save_user(uid: str, role: str, name: str, email: str, password_hash: str, org_id: str | None, created_at: str) -> None:
    _run("INSERT INTO users VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name", uid, role, name, email.lower(), password_hash, org_id, created_at)


def rename_user(uid: str, name: str) -> None:
    _run("UPDATE users SET name=? WHERE id=?", name, uid)


def set_password(uid: str, password_hash: str) -> None:
    _run("UPDATE users SET password_hash=? WHERE id=?", password_hash, uid)


def team(org_id: str | None, role: str) -> list[dict]:
    return _all("SELECT id, name, email FROM users WHERE role=? AND org_id IS ? ORDER BY created_at", role, org_id)


def org(org_id: str) -> dict | None:
    row = _one("SELECT body FROM orgs WHERE id=?", org_id)
    return json.loads(row["body"]) if row else None


def orgs() -> list[dict]:
    return [json.loads(r["body"]) for r in _all("SELECT body FROM orgs ORDER BY rowid DESC")]


def save_org(body: dict) -> dict:
    _run("INSERT INTO orgs VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body", body["id"], json.dumps(body, ensure_ascii=False))
    return body


def save_session(token_hash: str, uid: str, expires: int) -> None:
    _run("INSERT INTO sessions VALUES(?,?,?)", token_hash, uid, expires)


def session_user(token_hash: str, now: int) -> dict | None:
    return _one("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?", token_hash, now)


def end_session(token_hash: str) -> None:
    _run("DELETE FROM sessions WHERE token_hash=?", token_hash)


def end_other_sessions(uid: str, keep_hash: str) -> None:
    _run("DELETE FROM sessions WHERE user_id=? AND token_hash<>?", uid, keep_hash)


def save_invite(token_hash: str, role: str, org_id: str | None, expires: int) -> None:
    _run("INSERT INTO invites VALUES(?,?,?,?)", token_hash, role, org_id, expires)


def invite(token_hash: str, now: int) -> dict | None:
    return _one("SELECT * FROM invites WHERE token_hash=? AND expires>?", token_hash, now)


def use_invite(token_hash: str) -> bool:
    return _run("DELETE FROM invites WHERE token_hash=?", token_hash) == 1
