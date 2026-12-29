import secrets
from collections.abc import Iterator

from app.agents import runner as agents
from app.core.exceptions import AppError, Conflict, Denied
from app.core.security import sha256
from app.domain import rules, task
from app.infrastructure.database import lock
from app.repositories import accounts, audit, documents as db


def create(data: dict, org: dict, cid: str | None = None) -> dict:
    cid = cid or f"paper-{secrets.token_hex(3)}"
    campaign = {"id": cid, "org_id": org["id"], "company": org["name"], "status": "draft", "created_at": audit.now(), "rubric": dict(rules.DEFAULT_RUBRIC), "paper": None, **data}
    db.campaigns.save(cid, "", campaign)
    audit.record(cid, "recruiter", "paper.drafted", data["title"])
    return campaign


def prepare(cid: str, fresh: bool = True) -> Iterator[dict]:
    campaign = db.campaigns.get(cid)
    if campaign["status"] not in ("draft", "review_ready"):
        raise Conflict("This paper is already published.")
    for event in agents.prepare_paper(campaign["brief"], campaign["minutes"], fresh):
        if event["event"] == "result":
            campaign |= {"paper": event["paper"], "status": "review_ready"}
            db.campaigns.save(cid, "", campaign)
            audit.record(cid, "agents", "paper.prepared", f"valid={event['paper']['valid']}")
        yield event


def publish(cid: str, rubric: dict) -> dict:
    with lock:
        campaign = db.campaigns.get(cid)
        if campaign["status"] != "review_ready":
            raise Conflict("Marks are locked once a paper is published." if campaign["status"] in ("published", "locked") else "Prepare the paper first.")
        if (accounts.org(campaign["org_id"]) or {}).get("status") != "verified":
            raise Denied("A reviewer must verify your company before you can publish.")
        if not campaign["paper"]["valid"]:
            raise AppError("This paper has no validated task, so it cannot be published.")
        if not rules.valid_rubric(rubric):
            raise AppError("Marks must be whole numbers that add up to 100.")
        campaign |= {
            "status": "published", "rubric": rubric, "published_at": audit.now(),
            "policy_hash": sha256({"rubric": rubric, "task": sha256(task.STARTER), "minutes": campaign["minutes"]}),
        }
        db.campaigns.save(cid, "", campaign)
        audit.record(cid, "recruiter", "paper.published", f"policy {campaign['policy_hash'][:12]}")
    return campaign


def clean_brief(campaign: dict) -> str:
    """Candidates see the brief with pedigree filters removed."""
    return rules.without_sentences(campaign["brief"], (campaign.get("paper") or {}).get("strikes", []))


def public_view(campaign: dict) -> dict:
    keys = ("id", "company", "title", "cities", "mode", "employment", "salary_min", "salary_max", "openings", "minutes", "ai_allowed", "eligibility", "status")
    return {k: campaign[k] for k in keys} | {"brief": clean_brief(campaign), "skills": campaign["paper"]["skills"], "rubric": campaign["rubric"], "policy_hash": campaign["policy_hash"]}
