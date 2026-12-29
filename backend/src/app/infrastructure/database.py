"""Two SQLite files on purpose: the vault is a separate trust domain."""
import sqlite3
import threading
from pathlib import Path

from app.config import settings

lock = threading.RLock()

RECRUITMENT_SCHEMA = """
CREATE TABLE IF NOT EXISTS campaigns   (id TEXT PRIMARY KEY, parent TEXT, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS applications(id TEXT PRIMARY KEY, parent TEXT, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS checkpoints (id TEXT PRIMARY KEY, parent TEXT, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cases       (id TEXT PRIMARY KEY, parent TEXT, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS disclosures (id TEXT PRIMARY KEY, parent TEXT, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS runs        (id TEXT PRIMARY KEY, parent TEXT, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS audit (
  seq INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT, campaign_id TEXT, actor TEXT,
  action TEXT, detail TEXT, prev TEXT, hash TEXT);
CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit
  BEGIN SELECT RAISE(ABORT, 'audit is append-only'); END;
"""
VAULT_SCHEMA = """
CREATE TABLE IF NOT EXISTS identities (subject TEXT PRIMARY KEY, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orgs (id TEXT PRIMARY KEY, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, role TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, org_id TEXT, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS invites (token_hash TEXT PRIMARY KEY, role TEXT NOT NULL, org_id TEXT, expires INTEGER NOT NULL);
"""


def _open(path: Path, schema: str) -> sqlite3.Connection:
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.executescript(schema)
    return conn


recruitment = _open(settings.data_dir / "recruitment.db", RECRUITMENT_SCHEMA)
vault = _open(settings.data_dir / "vault.db", VAULT_SCHEMA)
