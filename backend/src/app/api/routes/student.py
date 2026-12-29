from fastapi import APIRouter

from app.api.deps import require
from app.api.schemas.requests import Apply, Code, DisclosureAnswer, Reply, Submit
from app.core.exceptions import Conflict
from app.repositories import documents as db, vault
from app.services import booklets, decisions

router = APIRouter(prefix="/student", tags=["student"])
Student = require("student")


@router.get("/booklets")
def mine(user: dict = Student):
    return [booklets.own_view(a) for a in db.applications.list() if a["subject"] == user["sub"]]


@router.post("/papers/{cid}/apply", status_code=201)
def apply(cid: str, body: Apply, user: dict = Student):
    if any(a["subject"] == user["sub"] for a in db.applications.list(cid)):
        raise Conflict("You already have a booklet for this paper.")
    app = booklets.open_booklet(cid, user["sub"])
    vault.put(user["sub"], body.model_dump())
    return booklets.own_view(app)


@router.get("/profile")
def profile(user: dict = Student):
    return vault.find(user["sub"]) or {"name": user["name"], "email": user["email"], "college": "", "college_tier": "other", "degree": "", "cgpa": None}


@router.put("/profile")
def save_profile(body: Apply, user: dict = Student):
    vault.put(user["sub"], body.model_dump())
    return body


@router.get("/booklets/{aid}")
def read(aid: str, user: dict = Student):
    return booklets.own_view(booklets.owned(aid, user["sub"]))


@router.post("/booklets/{aid}/start")
def start(aid: str, user: dict = Student):
    return booklets.own_view(booklets.start(booklets.owned(aid, user["sub"])))


@router.put("/booklets/{aid}/draft")
def draft(aid: str, body: Code, user: dict = Student):
    saved = booklets.autosave(booklets.owned(aid, user["sub"]), body.code)
    return {"seq": saved["seq"], "hash": saved["hash"], "at": saved["at"]}


@router.post("/booklets/{aid}/run")
def run(aid: str, body: Code, user: dict = Student):
    result = booklets.run_public(booklets.owned(aid, user["sub"]), body.code)
    return result | {"tests": booklets.label_tests(result)}


@router.post("/booklets/{aid}/submit")
def submit(aid: str, body: Submit, user: dict = Student):
    return booklets.own_view(booklets.submit(booklets.owned(aid, user["sub"]), body.code, body.explanation))


@router.post("/cases/{case_id}/reply")
def reply(case_id: str, body: Reply, user: dict = Student):
    return {"status": decisions.respond(case_id, user["sub"], body.text)["status"]}


@router.post("/booklets/{aid}/disclosure")
def disclosure(aid: str, body: DisclosureAnswer, user: dict = Student):
    app = booklets.owned(aid, user["sub"])
    decisions.answer_disclosure(app, body.answer)
    return booklets.own_view(app)
