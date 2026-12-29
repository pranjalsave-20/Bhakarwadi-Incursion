from fastapi import APIRouter, Response

from app.api.deps import COOKIE, CurrentUser
from app.api.schemas.requests import BriefCheck, CompanyProfile, DemoEntry, NewPassword, Rename, SignIn, SignUp
from app.config import settings
from app.core.exceptions import AppError, Denied
from app.core.security import sha256
from app.domain import rules, task
from app.integrations import llm
from app.repositories import accounts as repo, documents as db
from app.services import accounts, campaigns

router = APIRouter(tags=["entry"])


def _open(response: Response, token: str) -> dict:
    response.set_cookie(COOKIE, token, max_age=accounts.SESSION_SECONDS, httponly=True, samesite="lax", secure=settings.cookie_secure, path="/")
    return accounts.view(accounts.current(token))


@router.get("/health")
def health():
    return {"ok": True, "agents": "claude" if llm.enabled() else "rules"}


@router.post("/auth/sign-up", status_code=201)
def sign_up(body: SignUp, response: Response):
    return _open(response, accounts.sign_up(**body.model_dump()))


@router.post("/auth/sign-in")
def sign_in(body: SignIn, response: Response):
    return _open(response, accounts.sign_in(body.email, body.password))


@router.get("/auth/demo")
def demo_accounts():
    return [{"key": k, "label": d["label"], "detail": d["detail"]} for k, d in accounts.DEMO.items()] if settings.demo_mode else []


@router.post("/auth/demo")
def demo(body: DemoEntry, response: Response):
    return _open(response, accounts.demo_session(body.key))


@router.post("/auth/sign-out", status_code=204)
def sign_out(user: CurrentUser, response: Response):
    repo.end_session(sha256(user["token"]))
    response.delete_cookie(COOKIE, path="/")


@router.get("/auth/me")
def me(user: CurrentUser):
    return accounts.view(user)


def _editable(user: dict) -> None:
    if user["id"].startswith("demo-"):
        raise Denied("Sample accounts cannot be edited. Create your own account to try this.")


@router.put("/auth/me")
def rename(body: Rename, user: CurrentUser):
    _editable(user)
    repo.rename_user(user["id"], body.name)
    return accounts.view(user | {"name": body.name})


@router.put("/auth/password", status_code=204)
def password(body: NewPassword, user: CurrentUser):
    _editable(user)
    accounts.change_password(user, user["token"], body.current, body.new)


@router.get("/team")
def team(user: CurrentUser):
    if user["role"] == "student":
        raise Denied("Candidates do not have a team.")
    return repo.team(user["org_id"], user["role"])


@router.post("/team/invites", status_code=201)
def invite(user: CurrentUser):
    _editable(user)
    return {"token": accounts.create_invite(user)}


@router.get("/invites/{token}")
def read_invite(token: str):
    found = accounts.read_invite(token)
    return {"role": found["role"], "org_name": found["org_name"]}


@router.put("/organisation")
def organisation(body: CompanyProfile, user: CurrentUser):
    _editable(user)
    if user["role"] != "company":
        raise AppError("Only company accounts have a company profile.")
    return accounts.resubmit_org(user, **body.model_dump())


@router.get("/papers")
def open_papers():
    return [campaigns.public_view(c) for c in db.campaigns.list() if c["status"] in ("published", "locked")]


@router.post("/brief-check")
def brief_check(body: BriefCheck):
    """The landing page tool. Uses rules only, stores nothing."""
    return {"strikes": rules.find_prestige(body.brief), "skills": rules.find_skills(body.brief)}


@router.get("/task")
def task_text():
    return {"text": task.TEXT, "log": task.LOG, "change_signature": task.CHANGE_SIGNATURE}
