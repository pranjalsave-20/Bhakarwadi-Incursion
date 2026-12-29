import json

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.api.deps import require
from app.api.schemas.requests import DisclosureRequest, Mark, NewPaper, Publish, Reason
from app.core.exceptions import AppError, Conflict
from app.domain import rules
from app.repositories import documents as db
from app.services import booklets, campaigns, decisions, simulation

router = APIRouter(prefix="/company", tags=["company"], dependencies=[require("company")])


@router.get("/papers")
def papers():
    keys = ("id", "title", "company", "status", "cities", "minutes")
    return [{k: c[k] for k in keys} | {"booklets": len(db.applications.list(c["id"]))} for c in reversed(db.campaigns.list())]


@router.post("/papers", status_code=201)
def create(body: NewPaper):
    return campaigns.create(body.model_dump())


@router.get("/papers/{cid}")
def read(cid: str):
    return db.campaigns.get(cid) | {"criteria": [{"key": k, "label": c["label"], "by": c["by"]} for k, c in rules.CRITERIA.items()]}


@router.post("/papers/{cid}/prepare")
def prepare(cid: str):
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
def publish(cid: str, body: Publish):
    campaign = campaigns.publish(cid, body.rubric)
    if body.with_cohort:
        simulation.add_cohort(cid)
    return campaign


@router.get("/papers/{cid}/booklets")
def list_booklets(cid: str):
    campaign = db.campaigns.get(cid)
    return [booklets.blind_summary(a, campaign) for a in db.applications.list(cid)]


@router.get("/papers/{cid}/booklets/{alias}")
def read_booklet(cid: str, alias: str):
    return booklets.blind_view(booklets.by_alias(cid, alias), db.campaigns.get(cid))


@router.get("/papers/{cid}/booklets/{alias}/identity")
def identity(cid: str, alias: str):
    return decisions.reveal(cid, alias)


@router.post("/papers/{cid}/booklets/{alias}/marks")
def confirm(cid: str, alias: str, body: Mark):
    return booklets.confirm_mark(cid, alias, body.criterion, body.value, body.reason)


@router.get("/papers/{cid}/shortlist")
def shortlist(cid: str):
    return decisions.shortlist(cid)


@router.post("/papers/{cid}/lock")
def lock(cid: str, body: Reason):
    return decisions.lock_shortlist(cid, body.reason)


@router.post("/papers/{cid}/disclosures")
def ask_name(cid: str, body: DisclosureRequest):
    return decisions.request_disclosure(cid, body.alias, body.purpose)
