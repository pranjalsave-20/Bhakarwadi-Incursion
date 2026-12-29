"""Password hashing, opaque tokens and digests."""
import hashlib
import hmac
import json
import secrets

_N, _R, _P = 2**15, 8, 1


def sha256(value: str | dict | list) -> str:
    raw = value if isinstance(value, str) else json.dumps(value, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(raw.encode()).hexdigest()


def new_token() -> str:
    return secrets.token_urlsafe(32)


def _derive(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, n=_N, r=_R, p=_P, maxmem=64 * 1024 * 1024)


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}${_derive(password, salt).hex()}"


_DUMMY = hash_password(secrets.token_hex(8))


def check_password(password: str, stored: str | None) -> bool:
    """Does the same work when the account is missing, so timing does not reveal it."""
    salt, _, digest = (stored or _DUMMY).partition("$")
    match = hmac.compare_digest(_derive(password, bytes.fromhex(salt)).hex(), digest)
    return match and bool(stored)
