import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.api.deps import OwnPaper, require
from app.api.schemas.requests import DisclosureRequest, Mark, NewPaper, Publish, Reason
from app.config import settings
from app.core.exceptions import AppError, Conflict
from app.domain import rules
from app.repositories import accounts, documents as db
from app.services import booklets, campaigns, decisions, simulation

router = APIRouter(prefix="/company", tags=["company"], dependencies=[require("company")])
Company = require("company")


@router.get("/papers")
def papers(user: dict = Company):
    keys = ("id", "title", "company", "status", "cities", "minutes", "created_at")
    rows = []
    for c in reversed(db.campaigns.list()):
        if c["org_id"] != user["org_id"]:
            continue
        summaries = [booklets.blind_summary(a, c) for a in db.applications.list(c["id"])]
        handed_in = [s for s in summaries if s["marks"]]
        rows.append({k: c[k] for k in keys} | {
            "booklets": len(summaries), "handed_in": len(handed_in),
            "to_mark": sum(not s["marks"]["complete"] for s in handed_in),
            "flags": sum(s["case_status"] is not None and s["case_status"] not in decisions.CLOSED for s in summaries),
        })
    return rows


@router.post("/papers", status_code=201)
def create(body: NewPaper, user: dict = Company):
    return campaigns.create(body.model_dump(), accounts.org(user["org_id"]))


@router.get("/papers/{cid}")
def read(cid: OwnPaper):
    return db.campaigns.get(cid) | {"criteria": [{"key": k, "label": c["label"], "by": c["by"]} for k, c in rules.CRITERIA.items()]}


@router.post("/papers/{cid}/prepare")
def prepare(cid: OwnPaper):
    if db.campaigns.get(cid)["status"] not in ("draft", "review_ready"):
        raise Conflict("This paper is already published.")

    def stream():
        try:
            for event in campaigns.prepare(cid):
                yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"
        except AppError as error:
            yield f"data: {json.dumps({'event': 'error', 'message': error.message})}\n\n"

    return StreamingResponse(stream(), media_type="text/event-stream", headers={"Cache-Control": "no-cache"})


@router.post("/papers/{cid}/publish")
def publish(cid: OwnPaper, body: Publish):
    campaign = campaigns.publish(cid, body.rubric)
    if body.with_cohort and settings.demo_mode:
        simulation.add_cohort(cid)
    return campaign


@router.get("/papers/{cid}/booklets")
def list_booklets(cid: OwnPaper):
    campaign = db.campaigns.get(cid)
    return [booklets.blind_summary(a, campaign) for a in db.applications.list(cid)]


@router.get("/papers/{cid}/booklets/{alias}")
def read_booklet(cid: OwnPaper, alias: str):
    return booklets.blind_view(booklets.by_alias(cid, alias), db.campaigns.get(cid))


@router.get("/papers/{cid}/booklets/{alias}/identity")
def identity(cid: OwnPaper, alias: str):
    return decisions.reveal(cid, alias)


@router.post("/papers/{cid}/booklets/{alias}/marks")
def confirm(cid: OwnPaper, alias: str, body: Mark):
    return booklets.confirm_mark(cid, alias, body.criterion, body.value, body.reason)


@router.get("/papers/{cid}/shortlist")
def shortlist(cid: OwnPaper):
    return decisions.shortlist(cid)


@router.post("/papers/{cid}/lock")
def lock(cid: OwnPaper, body: Reason):
    return decisions.lock_shortlist(cid, body.reason)


@router.post("/papers/{cid}/disclosures")
def ask_name(cid: OwnPaper, body: DisclosureRequest):
    return decisions.request_disclosure(cid, body.alias, body.purpose)
