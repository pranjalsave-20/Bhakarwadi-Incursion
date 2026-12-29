import secrets

from fastapi import APIRouter

from app.api.schemas.requests import Enter
from app.core.security import issue_token
from app.domain import task
from app.integrations import llm
from app.repositories import documents as db
from app.services import booklets, campaigns

router = APIRouter(tags=["entry"])


@router.get("/health")
def health():
    return {"ok": True, "agents": "claude" if llm.enabled() else "rules"}


@router.post("/enter")
def enter(body: Enter):
    """Demo sign-in. A real deployment replaces this with an identity provider."""
    subject = f"{body.role}-{secrets.token_hex(8)}"
    if body.role == "student" and body.alias and body.campaign_id:
        subject = booklets.by_alias(body.campaign_id, body.alias)["subject"]
    return {"token": issue_token(body.role, subject), "role": body.role}


@router.get("/papers")
def open_papers():
    return [campaigns.public_view(c) for c in db.campaigns.list() if c["status"] in ("published", "locked")]


@router.get("/task")
def task_text():
    return {"text": task.TEXT, "log": task.LOG, "change_signature": task.CHANGE_SIGNATURE}
