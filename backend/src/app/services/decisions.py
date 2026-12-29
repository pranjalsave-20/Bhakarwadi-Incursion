"""Integrity cases, the fairness check, the blind lock, and consented disclosure."""
import difflib
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from app.core.exceptions import AppError, Conflict, Denied, NotFound
from app.core.security import sha256
from app.domain import rules
from app.infrastructure import java_runner
from app.infrastructure.database import lock
from app.repositories import audit, documents as db, vault
from app.services import booklets, campaigns

CLOSED = ("cleared", "inconclusive", "confirmed")
GRANT_MINUTES = 15


# ---- integrity ----

def case_view(case: dict) -> dict:
    app = db.applications.get(case["app_id"])
    points = db.checkpoints.list(app["id"])
    saved = next((c for c in reversed(points) if c["hash"] == case["saved_hash"]), None)
    diff = list(difflib.unified_diff((saved or {"code": ""})["code"].splitlines(), app["final_code"].splitlines(), "last save", "handed in", lineterm="", n=1))
    keys = ("id", "alias", "status", "opened_at", "saved_hash", "artifact_hash", "response", "decision_reason")
    return {k: case[k] for k in keys} | {
        "diff": diff, "simulated_reply": bool(app.get("scripted_reply")),
        "tests_saved": rules.share_passed(java_runner.run(saved["code"])["tests"], java_runner.ALL_GROUPS) if saved else None,
        "tests_final": rules.share_passed(app["final"]["tests"], java_runner.ALL_GROUPS),
    }


def ask_candidate(case_id: str) -> dict:
    with lock:
        case = db.cases.get(case_id)
        if case["status"] != "open":
            raise Conflict("The candidate has already been asked.")
        app = db.applications.get(case["app_id"])
        case["status"] = "response_requested"
        if app.get("scripted_reply"):
            case |= {"status": "in_review", "response": app["scripted_reply"]}
        db.cases.save(case_id, case["campaign_id"], case)
        audit.record(case["campaign_id"], "reviewer", "case.response_requested", case["alias"])
    return case_view(case)


def respond(case_id: str, subject: str, text: str) -> dict:
    with lock:
        case = db.cases.get(case_id)
        booklets.owned(case["app_id"], subject)
        if case["status"] != "response_requested":
            raise Conflict("This case is not waiting for a reply.")
        case |= {"status": "in_review", "response": text.strip()}
        db.cases.save(case_id, case["campaign_id"], case)
        audit.record(case["campaign_id"], case["alias"], "case.responded")
    return case


def decide(case_id: str, decision: str, reason: str) -> dict:
    with lock:
        case = db.cases.get(case_id)
        if case["status"] != "in_review":
            raise Conflict("Hear the candidate before deciding.")
        case |= {"status": decision, "decision_reason": reason.strip()}
        db.cases.save(case_id, case["campaign_id"], case)
        audit.record(case["campaign_id"], "reviewer", f"case.{decision}", f"{case['alias']}: {reason.strip()}")
    return case_view(case)


# ---- fairness ----

def _handed_in(cid: str) -> list[dict]:
    return [a for a in db.applications.list(cid) if a["stage"] == "handed_in"]


def _fingerprint(apps: list[dict]) -> str:
    return sha256(sorted(sha256(a["code"] + a["final_code"]) for a in apps))


def fairness_check(cid: str) -> dict:
    """Swaps identities between booklets, re-runs the work, and probes the access rules."""
    campaign, apps = db.campaigns.get(cid), _handed_in(cid)
    if len(apps) < 2:
        raise AppError("At least two booklets are needed to swap names.")
    people = {a["alias"]: vault.get(a["subject"]) for a in apps}

    with ThreadPoolExecutor(2) as pool:
        reruns = list(pool.map(lambda a: (java_runner.run(a["code"], fresh=True), java_runner.run(a["final_code"], fresh=True)), apps))
    swaps = []
    for app, (base, final) in zip(apps, reruns):
        original = booklets.marks(app, campaign)["total"]
        remarked = rules.mark(campaign["rubric"], base["tests"], final["tests"], app["human"])["total"]
        own_digest = sha256(rules.scoring_input(app | people[app["alias"]]))
        others = [p for alias, p in people.items() if alias != app["alias"]]
        same_input = all(sha256(rules.scoring_input(app | p)) == own_digest for p in others)
        own_resume = rules.baseline_score(people[app["alias"]])
        swing = max(abs(rules.baseline_score(p) - own_resume) for p in others)
        swaps.append({"alias": app["alias"], "blind_change": round(abs(remarked - original), 1), "resume_change": round(swing, 1), "ok": same_input and remarked == original})

    blind_json = "\n".join(str(booklets.blind_view(a, campaign)) for a in apps)
    secrets_found = [v for p in people.values() for v in (p["name"], p["college"], p["email"]) if v.lower() in blind_json.lower()]

    def refused(action) -> bool:
        try:
            action()
        except (Denied, Conflict):
            return True
        return False

    checks = [
        {"name": "Swapping names changes no mark", "ok": all(s["ok"] for s in swaps), "detail": f"{len(apps)} booklets re-run with every other candidate's details"},
        {"name": "Examiner data holds no identity", "ok": not secrets_found, "detail": f"Searched {len(blind_json):,} characters for names, colleges and emails"},
        {"name": "Names cannot be opened early", "ok": campaign["status"] == "locked" or refused(lambda: reveal(cid, apps[0]["alias"])), "detail": "Asked the server for a name before the lock"},
        {"name": "Marks cannot be changed midway", "ok": refused(lambda: campaigns.publish(cid, rules.DEFAULT_RUBRIC)), "detail": "Tried to rewrite the marking scheme after publishing"},
    ]
    report = {"at": audit.now(), "passed": all(c["ok"] for c in checks), "checks": checks, "swaps": swaps, "fingerprint": _fingerprint(apps)}
    with lock:
        campaign = db.campaigns.get(cid) | {"fairness": report}
        db.campaigns.save(cid, "", campaign)
        audit.record(cid, "fairness agent", "fairness.passed" if report["passed"] else "fairness.failed", f"{len(apps)} booklets")
    return report


# ---- shortlist ----

def _ranked(cid: str, campaign: dict) -> list[dict]:
    rows = []
    for app in _handed_in(cid):
        summary = booklets.blind_summary(app, campaign)
        if summary["case_status"] == "confirmed":
            continue
        change = next(r["value"] or 0 for r in summary["marks"]["rows"] if r["key"] == "mutation")
        rows.append(summary | {"tie_break": change})
    return sorted(rows, key=lambda r: (-r["marks"]["total"], -r["tie_break"], r["alias"]))


def gates(cid: str, campaign: dict) -> list[dict]:
    apps = _handed_in(cid)
    unmarked = [a["alias"] for a in apps if not booklets.marks(a, campaign)["complete"]]
    open_cases = [c["alias"] for c in db.cases.list(cid) if c["status"] not in CLOSED]
    report = campaign.get("fairness")
    fresh = bool(report and report["passed"] and report["fingerprint"] == _fingerprint(apps))
    return [
        {"key": "marks", "name": "Every booklet is marked", "ok": bool(apps) and not unmarked, "detail": ", ".join(unmarked)},
        {"key": "cases", "name": "Every flag is settled", "ok": not open_cases, "detail": ", ".join(open_cases)},
        {"key": "fairness", "name": "The name-swap check passed", "ok": fresh, "detail": "" if fresh else ("New work arrived since the last check" if report else "Not run yet")},
    ]


def shortlist(cid: str) -> dict:
    campaign = db.campaigns.get(cid)
    locked = campaign["status"] == "locked"
    ranked = campaign["lock"]["ranked"] if locked else _ranked(cid, campaign)
    view = {"status": campaign["status"], "size": campaign["shortlist_size"], "ranked": ranked, "gates": gates(cid, campaign), "lock": None, "comparison": None}
    if locked:
        view["lock"] = {k: campaign["lock"][k] for k in ("at", "reason", "hash")}
        view["comparison"] = comparison(cid, ranked, campaign["shortlist_size"])
        view["disclosures"] = {db.applications.get(d["app_id"])["alias"]: {"status": status_of(d), "expires_at": d["expires_at"]} for d in db.disclosures.list(cid)}
    return view


def comparison(cid: str, ranked: list[dict], size: int) -> dict:
    """Judge-only, after the lock. Shows what a prestige filter would have done."""
    score = {r["alias"]: r["marks"]["total"] for r in ranked}
    rows = []
    for alias in score:
        person = vault.get(booklets.by_alias(cid, alias)["subject"])
        rows.append({"alias": alias, "resume": rules.baseline_score(person), "work": score[alias], "tier": person["college_tier"], "cgpa": person["cgpa"]})
    resume_top = [r["alias"] for r in sorted(rows, key=lambda r: -r["resume"])][:size]
    blind_top = [r["alias"] for r in ranked][:size]
    mean = lambda names: round(sum(score[a] for a in names) / len(names), 1) if names else 0
    return {
        "rows": rows, "resume_top": resume_top, "blind_top": blind_top,
        "entered": [a for a in blind_top if a not in resume_top], "left": [a for a in resume_top if a not in blind_top],
        "resume_mean": mean(resume_top), "blind_mean": mean(blind_top),
    }


def lock_shortlist(cid: str, reason: str) -> dict:
    with lock:
        campaign = db.campaigns.get(cid)
        if campaign["status"] != "published":
            raise Conflict("This shortlist is already locked." if campaign["status"] == "locked" else "Publish the paper first.")
        waiting = [g["name"] for g in gates(cid, campaign) if not g["ok"]]
        if waiting:
            raise Conflict("Not ready to lock. Still needed: " + "; ".join(waiting) + ".")
        ranked = _ranked(cid, campaign)
        campaign |= {"status": "locked", "lock": {"at": audit.now(), "reason": reason.strip(), "ranked": ranked, "hash": sha256(ranked)}}
        db.campaigns.save(cid, "", campaign)
        audit.record(cid, "recruiter", "shortlist.locked", f"snapshot {campaign['lock']['hash'][:12]}")
    return shortlist(cid)


# ---- disclosure ----

def status_of(d: dict) -> str:
    if d["status"] == "granted" and datetime.now(timezone.utc) > datetime.fromisoformat(d["expires_at"]):
        return "expired"
    return d["status"]


def request_disclosure(cid: str, alias: str, purpose: str) -> dict:
    with lock:
        campaign = db.campaigns.get(cid)
        if campaign["status"] != "locked":
            raise Denied("Names stay sealed until the shortlist is locked.")
        if alias not in [r["alias"] for r in campaign["lock"]["ranked"]][: campaign["shortlist_size"]]:
            raise Denied("Only shortlisted candidates can be asked.")
        app = booklets.by_alias(cid, alias)
        current = db.disclosures.find(app["id"])
        if current and status_of(current) != "expired":
            raise Conflict("This candidate has already been asked.")
        db.disclosures.save(app["id"], cid, {"app_id": app["id"], "status": "requested", "purpose": purpose.strip(), "expires_at": None})
        audit.record(cid, "recruiter", "disclosure.requested", alias)
    return shortlist(cid)


def answer_disclosure(app: dict, answer: str) -> dict:
    with lock:
        d = db.disclosures.find(app["id"])
        allowed = {"granted": ("requested",), "declined": ("requested",), "revoked": ("granted",)}
        if not d or d["status"] not in allowed[answer]:
            raise Conflict("There is no request to answer.")
        d["status"] = answer
        if answer == "granted":
            d["expires_at"] = (datetime.now(timezone.utc) + timedelta(minutes=GRANT_MINUTES)).isoformat(timespec="seconds")
        db.disclosures.save(app["id"], app["campaign_id"], d)
        audit.record(app["campaign_id"], app["alias"], f"disclosure.{answer}")
    return d


def reveal(cid: str, alias: str) -> dict:
    campaign, app = db.campaigns.get(cid), booklets.by_alias(cid, alias)
    d = db.disclosures.find(app["id"])
    if campaign["status"] != "locked":
        audit.record(cid, "recruiter", "identity.denied", f"{alias}: marks not locked")
        raise Denied("Names stay sealed until the shortlist is locked.")
    if not d or status_of(d) != "granted":
        audit.record(cid, "recruiter", "identity.denied", f"{alias}: no consent")
        raise Denied("The candidate has not agreed to share their name.")
    audit.record(cid, "recruiter", "identity.opened", alias)
    person = vault.get(app["subject"])
    return {k: person[k] for k in ("name", "email", "college", "degree", "cgpa")} | {"alias": alias, "expires_at": d["expires_at"]}
