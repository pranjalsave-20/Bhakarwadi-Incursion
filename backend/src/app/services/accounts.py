import secrets
import threading
import time

from app.config import settings
from app.core.exceptions import AppError, Conflict, Denied, NotFound, TooMany, Unauthenticated
from app.core.security import check_password, hash_password, new_token, sha256
from app.repositories import accounts as repo, audit, vault

SESSION_SECONDS = 7 * 24 * 3600
INVITE_SECONDS = 7 * 24 * 3600
WINDOW, MAX_FAILURES = 15 * 60, 5
_failures: dict[str, list[float]] = {}
_failures_lock = threading.Lock()

DEMO_ORG = "org-demo"
DEMO = {
    "company": {"uid": "demo-company", "role": "company", "name": "Ira Bhosale", "label": "Company", "detail": "Dukaan Lane, with three booklets to look at"},
    "reviewer": {"uid": "demo-reviewer", "role": "admin", "name": "Nikhil Rane", "label": "Reviewer", "detail": "One flag is waiting for a decision"},
    "candidate": {"uid": "demo-new", "role": "student", "name": "Tanvi Phalke", "label": "New candidate", "detail": "Has not applied anywhere yet"},
    "A": {"uid": "demo-a", "role": "student", "name": "Ritvik Sarpotdar", "label": "Booklet A-101", "detail": "Has handed in"},
    "B": {"uid": "demo-b", "role": "student", "name": "Meenal Ghatge", "label": "Booklet B-202", "detail": "Has handed in"},
    "C": {"uid": "demo-c", "role": "student", "name": "Faizan Contractor", "label": "Booklet C-303", "detail": "Has handed in, with a flag"},
}


def seed_demo() -> None:
    """Sample accounts have no password, so only the demo buttons can open them."""
    repo.save_org({"id": DEMO_ORG, "name": "Dukaan Lane", "website": "", "about": "Fictional neighbourhood shopping app", "status": "verified", "reason": "Sample company", "created_at": audit.now()})
    for key, d in DEMO.items():
        repo.save_user(d["uid"], d["role"], d["name"], f"{key.lower()}@demo.invalid", "", DEMO_ORG if d["role"] == "company" else None, audit.now())
    vault.put("demo-new", {"name": "Tanvi Phalke", "email": "tanvi@example.invalid", "college": "Wardha Valley College", "college_tier": "unranked", "degree": "B.E. 2026", "cgpa": 7.8})


def start_session(uid: str) -> str:
    token = new_token()
    repo.save_session(sha256(token), uid, int(time.time()) + SESSION_SECONDS)
    return token


def demo_session(key: str) -> str:
    if not settings.demo_mode or key not in DEMO:
        raise NotFound("Sample accounts are turned off.")
    return start_session(DEMO[key]["uid"])


def _throttle(key: str) -> None:
    with _failures_lock:
        recent = [t for t in _failures.get(key, []) if t > time.time() - WINDOW]
        _failures[key] = recent
        if len(recent) >= MAX_FAILURES:
            raise TooMany("Too many attempts. Wait 15 minutes, then try again.")


def _failed(key: str) -> None:
    with _failures_lock:
        _failures.setdefault(key, []).append(time.time())


def sign_in(email: str, password: str) -> str:
    key = email.lower()
    _throttle(key)
    user = repo.user_by_email(email)
    if not check_password(password, user["password_hash"] if user else None):
        _failed(key)
        raise Unauthenticated("That email and password do not match.")
    with _failures_lock:
        _failures.pop(key, None)
    return start_session(user["id"])


def sign_up(name: str, email: str, password: str, role: str, company: str, website: str, invite_token: str) -> str:
    if repo.user_by_email(email):
        raise Conflict("An account with this email already exists. Sign in instead.")
    org_id = None
    if invite_token:
        invite = read_invite(invite_token)
        role, org_id = invite["role"], invite["org_id"]
    elif role == "company" and len(company) < 2:
        raise AppError("Enter your company name.")
    password_hash = hash_password(password)
    if invite_token:
        if not repo.use_invite(sha256(invite_token)):
            raise NotFound("This invitation was already used.")
    elif role == "company":
        org_id = f"org-{secrets.token_hex(5)}"
        repo.save_org({"id": org_id, "name": company, "website": website, "about": "", "status": "pending", "reason": "", "created_at": audit.now()})
    uid = f"user-{secrets.token_hex(8)}"
    repo.save_user(uid, role, name, email, password_hash, org_id, audit.now())
    return start_session(uid)


def current(token: str) -> dict:
    user = repo.session_user(sha256(token), int(time.time())) if token else None
    if not user:
        raise Unauthenticated("Sign in to continue.")
    return user


def view(user: dict) -> dict:
    org = repo.org(user["org_id"]) if user["org_id"] else None
    key = next((k for k, d in DEMO.items() if d["uid"] == user["id"]), None)
    return {k: user[k] for k in ("id", "role", "name", "email")} | {"org": org, "demo": key is not None, "demo_key": key}


def change_password(user: dict, token: str, old: str, new: str) -> None:
    _throttle(user["id"])
    if not check_password(old, user["password_hash"]):
        _failed(user["id"])
        raise AppError("Your current password is not correct.")
    repo.set_password(user["id"], hash_password(new))
    repo.end_other_sessions(user["id"], sha256(token))


def read_invite(token: str) -> dict:
    invite = repo.invite(sha256(token), int(time.time()))
    if not invite:
        raise NotFound("This invitation has ended or was already used.")
    org = repo.org(invite["org_id"]) if invite["org_id"] else None
    return invite | {"org_name": org["name"] if org else "SkillProof review desk"}


def create_invite(user: dict) -> str:
    if user["role"] == "student":
        raise Denied("Candidates do not have a team.")
    token = new_token()
    repo.save_invite(sha256(token), user["role"], user["org_id"], int(time.time()) + INVITE_SECONDS)
    return token


def verify_org(org_id: str, status: str, reason: str) -> dict:
    org = repo.org(org_id)
    if not org:
        raise NotFound("Company not found.")
    return repo.save_org(org | {"status": status, "reason": reason})


def resubmit_org(user: dict, name: str, website: str, about: str) -> dict:
    org = repo.org(user["org_id"])
    changed = name != org["name"] or website != org["website"]
    # A verified company that changes who it claims to be needs a fresh check.
    status = "pending" if changed or org["status"] == "rejected" else org["status"]
    return repo.save_org(org | {"name": name, "website": website, "about": about, "status": status, "reason": "" if status == "pending" else org["reason"]})
