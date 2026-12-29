from fastapi import APIRouter

from app.api.deps import require
from app.api.schemas.requests import Decision
from app.repositories import audit, documents as db
from app.services import decisions, simulation

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[require("admin")])


@router.get("/papers")
def papers():
    return [{"id": c["id"], "title": c["title"], "status": c["status"]} for c in reversed(db.campaigns.list()) if c["status"] in ("published", "locked")]


@router.get("/papers/{cid}")
def overview(cid: str):
    campaign = db.campaigns.get(cid)
    return {
        "cases": [decisions.case_view(c) for c in db.cases.list(cid)],
        "fairness": campaign.get("fairness"),
        "audit": audit.entries(cid),
        "chain_ok": audit.verify_chain(),
    }


@router.post("/cases/{case_id}/ask")
def ask(case_id: str):
    return decisions.ask_candidate(case_id)


@router.post("/cases/{case_id}/decide")
def decide(case_id: str, body: Decision):
    return decisions.decide(case_id, body.decision, body.reason)


@router.post("/papers/{cid}/fairness")
def fairness(cid: str):
    return decisions.fairness_check(cid)


@router.post("/reset", status_code=204)
def reset():
    simulation.reset()
