"""Sitting the paper and marking it. Views returned here are built from allowlists."""
import secrets
from datetime import datetime, timedelta, timezone

from app.agents import runner as agents
from app.core.exceptions import AppError, Conflict, Denied, NotFound
from app.core.security import sha256
from app.domain import rules, task
from app.infrastructure import java_runner
from app.infrastructure.database import lock
from app.repositories import audit, documents as db, vault

LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"


def new_alias(cid: str) -> str:
    used = {a["alias"] for a in db.applications.list(cid)}
    while (alias := f"{secrets.choice(LETTERS)}-{secrets.randbelow(900) + 100}") in used:
        pass
    return alias


def open_booklet(cid: str, subject: str, alias: str | None = None) -> dict:
    with lock:
        campaign = db.campaigns.get(cid)
        if campaign["status"] != "published":
            raise Conflict("This paper is not open.")
        if any(a["subject"] == subject for a in db.applications.list(cid)):
            raise Conflict("You already have a booklet for this paper.")
        aid = f"bk-{secrets.token_hex(6)}"
        app = {
            "id": aid, "campaign_id": cid, "alias": alias or new_alias(cid), "subject": subject, "stage": "ready",
            "started_at": None, "deadline": None, "code": "", "final_code": "", "explanation": "",
            "base": None, "final": None, "human": {}, "follow_up": None,
        }
        db.applications.save(aid, cid, app)
        audit.record(cid, app["alias"], "booklet.issued", "Name kept in the vault")
    return app


def by_alias(cid: str, alias: str) -> dict:
    for a in db.applications.list(cid):
        if a["alias"] == alias:
            return a
    raise NotFound("Booklet not found.")


def owned(aid: str, subject: str) -> dict:
    app = db.applications.get(aid)
    if app["subject"] != subject:
        raise Denied("This booklet belongs to another candidate.")
    return app


def save(app: dict) -> dict:
    return db.applications.save(app["id"], app["campaign_id"], app)


# ---- sitting ----

def start(app: dict) -> dict:
    if app["stage"] == "ready":
        begun = datetime.now(timezone.utc)
        minutes = db.campaigns.get(app["campaign_id"])["minutes"]
        app |= {"stage": "repair", "started_at": begun.isoformat(timespec="seconds"), "deadline": (begun + timedelta(minutes=minutes)).isoformat(timespec="seconds")}
        save(app)
        checkpoint(app, "opened", task.STARTER)
        audit.record(app["campaign_id"], app["alias"], "attempt.started")
    return app


def expired(app: dict) -> bool:
    return datetime.now(timezone.utc) > datetime.fromisoformat(app["deadline"])


def latest(app: dict) -> dict:
    return db.checkpoints.list(app["id"])[-1]


def checkpoint(app: dict, kind: str, code: str, tests: list[dict] | None = None, at: str | None = None) -> dict:
    with lock:
        past = db.checkpoints.list(app["id"])
        if past and kind == "saved" and past[-1]["hash"] == sha256(code):
            return past[-1]
        cp = {"seq": len(past) + 1, "kind": kind, "at": at or audit.now(), "code": code, "hash": sha256(code), "tests": tests}
        db.checkpoints.save(f"{app['id']}:{cp['seq']}", app["id"], cp)
    return cp


def writable(app: dict) -> None:
    if app["stage"] not in ("repair", "change"):
        raise Conflict("This booklet is not open for writing.")
    if expired(app):
        raise Conflict("Time is over. Submit to hand in your last saved work.")


def autosave(app: dict, code: str) -> dict:
    writable(app)
    if len(code) > java_runner.MAX_SOURCE:
        raise AppError("The file is larger than 40,000 characters.")
    return checkpoint(app, "saved", code)


def run_public(app: dict, code: str) -> dict:
    writable(app)
    result = java_runner.run(code, ("public",))
    checkpoint(app, "run", code, result["tests"])
    return result


def submit(app: dict, code: str, explanation: str = "") -> dict:
    """First call hands in the repair. Second call hands in the change request."""
    if app["stage"] not in ("repair", "change"):
        raise Conflict("This booklet is already handed in.")
    late = expired(app)
    saved = latest(app)
    if late:
        code = saved["code"]
    result = java_runner.run(code)
    if app["stage"] == "repair":
        app |= {"code": code, "base": result, "stage": "change"}
        checkpoint(app, "repair handed in", code, result["tests"])
        save(app)
        if not late:
            return app
    return finish(app, code, result, explanation, saved["hash"])


def finish(app: dict, code: str, result: dict, explanation: str, saved_hash: str) -> dict:
    checks = rules.quality_checks(code)
    # The repair is handed in before the change request exists, so skip its change tests.
    repair = [t for t in app["base"]["tests"] if t["group"] != "mutation"]
    failed = [t["id"] for t in [*repair, *result["tests"]] if t["status"] != "pass"]
    app |= {
        "final_code": code, "final": result, "explanation": explanation.strip(), "stage": "handed_in",
        "human": {
            "quality": {"proposed": sum(c["ok"] for c in checks) / len(checks), "confirmed": None, "reason": "", "checks": checks},
            "explanation": {"proposed": None, "confirmed": None, "reason": ""},
        },
        "follow_up": agents.follow_up_questions(code, list(dict.fromkeys(failed))),
    }
    save(app)
    if sha256(code) != saved_hash:
        open_case(app, saved_hash, sha256(code))
    checkpoint(app, "handed in", code, result["tests"])
    audit.record(app["campaign_id"], app["alias"], "attempt.submitted", f"artifact {sha256(code)[:12]}")
    return app


def open_case(app: dict, saved_hash: str, artifact_hash: str) -> None:
    case_id = f"case-{secrets.token_hex(3)}"
    db.cases.save(case_id, app["campaign_id"], {
        "id": case_id, "campaign_id": app["campaign_id"], "app_id": app["id"], "alias": app["alias"], "status": "open", "opened_at": audit.now(),
        "saved_hash": saved_hash, "artifact_hash": artifact_hash, "response": "", "decision_reason": "",
    })
    audit.record(app["campaign_id"], "evidence agent", "case.opened", f"{app['alias']}: hand-in differs from last save")


# ---- views ----

def label_tests(result: dict | None) -> list[dict]:
    return [t | {"label": task.TEST_LABELS[t["id"]]} for t in (result or {}).get("tests", [])]


def tests_of(app: dict) -> list[dict]:
    """Repair tests come from the repair; change tests come from the final hand-in."""
    base = [t for t in label_tests(app["base"]) if t["group"] != "mutation"]
    return base + [t for t in label_tests(app["final"]) if t["group"] == "mutation"]


def marks(app: dict, campaign: dict) -> dict | None:
    if app["stage"] != "handed_in":
        return None
    return rules.mark(campaign["rubric"], app["base"]["tests"], app["final"]["tests"], app["human"])


def case_of(app: dict) -> dict | None:
    return next((c for c in db.cases.list(app["campaign_id"]) if c["app_id"] == app["id"]), None)


def blind_summary(app: dict, campaign: dict) -> dict:
    case = case_of(app)
    return {"alias": app["alias"], "stage": app["stage"], "marks": marks(app, campaign), "case_status": case["status"] if case else None}


def blind_view(app: dict, campaign: dict) -> dict:
    handed_in = app["stage"] == "handed_in"
    return blind_summary(app, campaign) | {
        "tests": tests_of(app) if handed_in else [],
        "explanation": app["explanation"], "follow_up": app["follow_up"],
        "timeline": [{k: c[k] for k in ("seq", "kind", "at", "code", "hash")} | {"passed": rules.share_passed(c["tests"], ("public",)) if c["tests"] else None} for c in db.checkpoints.list(app["id"])] if handed_in else [],
        "artifact_hash": sha256(app["final_code"]) if handed_in else None,
    }


def confirm_mark(cid: str, alias: str, key: str, value: float, reason: str) -> dict:
    with lock:
        campaign, app = db.campaigns.get(cid), by_alias(cid, alias)
        if campaign["status"] == "locked":
            raise Conflict("Marks are locked.")
        if app["stage"] != "handed_in" or key not in rules.HUMAN:
            raise AppError("This mark cannot be set by an examiner.")
        limit = campaign["rubric"][key]
        if not 0 <= value <= limit:
            raise AppError(f"Enter a mark from 0 to {limit}.")
        app["human"][key] |= {"confirmed": value / limit if limit else 0, "reason": reason.strip()}
        save(app)
        audit.record(cid, "examiner", "mark.confirmed", f"{alias} {key} {value}/{limit}")
    return blind_view(app, campaign)


def own_view(app: dict) -> dict:
    campaign = db.campaigns.get(app["campaign_id"])
    handed_in = app["stage"] == "handed_in"
    view = {
        "id": app["id"], "alias": app["alias"], "stage": app["stage"], "started_at": app["started_at"], "deadline": app["deadline"],
        "server_now": datetime.now(timezone.utc).isoformat(), "campaign": {"id": campaign["id"], "title": campaign["title"], "company": campaign["company"], "minutes": campaign["minutes"], "ai_allowed": campaign["ai_allowed"], "status": campaign["status"]},
        "code": latest(app)["code"] if app["started_at"] else "", "marks": marks(app, campaign),
    }
    if handed_in:
        view |= {"tests": tests_of(app), "skills": skill_dna(app), "opportunities": opportunities(app)}
        case = case_of(app)
        view["case"] = {k: case[k] for k in ("id", "status", "response", "decision_reason")} if case else None
        disclosure = db.disclosures.find(app["id"])
        view["disclosure"] = {k: disclosure[k] for k in ("status", "purpose", "expires_at")} if disclosure else None
    return view


def skill_dna(app: dict) -> list[dict]:
    by_id = {t["id"]: t for t in tests_of(app)}
    out = []
    for skill, ids in task.SKILL_EVIDENCE.items():
        evidence = [{"label": task.TEST_LABELS[i], "ok": by_id.get(i, {}).get("status") == "pass"} for i in ids]
        passed = sum(e["ok"] for e in evidence)
        out.append({"skill": skill, "evidence": evidence, "passed": passed, "practice": None if passed == len(ids) else task.PRACTICE[skill]})
    return out


def opportunities(app: dict) -> list[dict]:
    strong = {s["skill"] for s in skill_dna(app) if s["passed"] >= 0.75 * len(s["evidence"])}
    roles = [{"title": r["title"], "have": [n for n in r["needs"] if n in strong], "missing": [n for n in r["needs"] if n not in strong]} for r in task.ROLES]
    return sorted(roles, key=lambda r: len(r["missing"]))


def identity_of(app: dict) -> dict:
    return vault.get(app["subject"])
