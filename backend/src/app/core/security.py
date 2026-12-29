"""Signed demo tokens and hashing helpers. Not a replacement for real OIDC."""
import base64
import hashlib
import hmac
import json
import secrets
import time

from app.config import settings
from app.core.exceptions import Unauthenticated



def _load_secret() -> bytes:
    """Uses TOKEN_SECRET, or a generated key kept in the ignored data folder so restarts do not end a paper."""
    if settings.token_secret:
        return settings.token_secret.encode()
    path = settings.data_dir / "token.key"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(secrets.token_hex(32))
    return path.read_text().encode()


_SECRET = _load_secret()
TOKEN_TTL = 8 * 3600


def sha256(value: str | dict | list) -> str:
    raw = value if isinstance(value, str) else json.dumps(value, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(raw.encode()).hexdigest()


def _sign(body: str) -> str:
    return hmac.new(_SECRET, body.encode(), hashlib.sha256).hexdigest()


def issue_token(role: str, subject: str) -> str:
    claims = {"role": role, "sub": subject, "exp": int(time.time()) + TOKEN_TTL}
    body = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode()
    return f"{body}.{_sign(body)}"


def read_token(token: str) -> dict:
    body, _, signature = token.partition(".")
    if not hmac.compare_digest(signature.encode(), _sign(body).encode()):
        raise Unauthenticated("Sign in again.")
    claims = json.loads(base64.urlsafe_b64decode(body))
    if claims["exp"] < time.time():
        raise Unauthenticated("Your session ended. Sign in again.")
    return claims
