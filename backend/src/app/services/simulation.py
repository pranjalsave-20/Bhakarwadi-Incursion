"""Synthetic cohort and reset. Every person and company here is invented."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

from app.core.security import sha256
from app.domain import rules, task
from app.infrastructure import java_runner
from app.infrastructure.database import lock
from app.repositories import accounts as repo, audit, documents as db, vault
from app.services import accounts, booklets, campaigns

DEMO_ID = "java-backend"
OFFLINE_NOTE = "\n// saved offline, sent when the network came back\n"
BRIEF = (
    "We need a Java backend developer who can debug production incidents and fix our REST APIs under real traffic. "
    "You will own payments, write tests and work with SQL. "
    "Tier-1 college preferred, minimum CGPA 8.0. Excellent English is a must."
)
PEOPLE = {
    "A": {"alias": "A-101", "person": {"name": "Ritvik Sarpotdar", "email": "ritvik@example.invalid", "college": "Meridian Institute of Technology, Mumbai", "college_tier": "well_known", "degree": "B.Tech 2026", "cgpa": 9.4},
          "explanation": "Coupon was null so I added a null check. It works now.",
          "human": {"quality": (0.2, "Fixes the crash only. Text is still compared by reference."), "explanation": (0.4, "Names one bug. No proof the fix works.")}},
    "B": {"alias": "B-202", "person": {"name": "Meenal Ghatge", "email": "meenal@example.invalid", "college": "Godavari College of Engineering, Latur", "college_tier": "unranked", "degree": "B.E. 2026", "cgpa": 7.2},
          "explanation": "सबसे खतरनाक bug sku() == था। वह test में pass हो सकता है क्योंकि छोटे strings intern होते हैं, पर production में JSON से आए strings अलग object होते हैं। I checked it with two lines built from new String.",
          "human": {"quality": (0.8, "Clear and safe. The request map grows without a limit."), "explanation": (1.0, "Explains why == passes in tests and fails in production.")}},
    "C": {"alias": "C-303", "person": {"name": "Faizan Contractor", "email": "faizan@example.invalid", "college": "Sinhgiri Institute, Nashik", "college_tier": "other", "degree": "B.E. 2026", "cgpa": 8.5},
          "explanation": "The total was stored in an int, so large orders overflowed. I changed it to long and tried a one crore order.",
          "human": {},
          "reply": "My train lost network near Kasara. I finished offline and handed in when the signal came back. The code is the same apart from a comment."},
}


def warm_runs() -> None:
    codes = [task.STARTER] + [task.source(f"seeds/{k}{s}") for k in PEOPLE for s in ("", ".mutation")]
    codes.append(task.source("seeds/C.mutation") + OFFLINE_NOTE)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(java_runner.run, codes))


def add_cohort(cid: str, *, fixed_aliases: bool = False) -> None:
    for key, spec in PEOPLE.items():
        subject = accounts.DEMO[key]["uid"]
        vault.put(subject, spec["person"])
        app = booklets.open_booklet(cid, subject, spec["alias"] if fixed_aliases else None)
        repair, final = task.source(f"seeds/{key}"), task.source(f"seeds/{key}.mutation")
        begun = datetime.now(timezone.utc) - timedelta(minutes=50)
        at = lambda m: (begun + timedelta(minutes=m)).isoformat(timespec="seconds")
        app |= {"stage": "change", "started_at": at(0), "deadline": at(45), "code": repair, "base": java_runner.run(repair)}
        if "reply" in spec:
            app["scripted_reply"] = spec["reply"]
        first_patch = task.source("seeds/A")
        steps = [("opened", task.STARTER, 0), ("run", first_patch, 6), ("saved", repair, 21), ("repair handed in", repair, 27), ("saved", final, 38)]
        for kind, code, minute in steps:
            tests = java_runner.run(code)["tests"] if kind in ("run", "repair handed in") else None
            if not (kind == "saved" and code == first_patch):
                booklets.checkpoint(app, kind, code, tests, at(minute))
        handed = final + OFFLINE_NOTE if "reply" in spec else final
        booklets.finish(app, handed, java_runner.run(handed), spec["explanation"], sha256(final))
        rubric = db.campaigns.get(cid)["rubric"]
        for criterion, (share, reason) in spec["human"].items():
            booklets.confirm_mark(cid, app["alias"], criterion, round(rubric[criterion] * share, 1), reason)


def delete_paper(cid: str) -> None:
    for app in db.applications.list(cid):
        db.checkpoints.delete_children(app["id"])
    for table in (db.applications, db.cases, db.disclosures):
        table.delete_children(cid)
    db.campaigns.delete(cid)
    audit.clear(cid)


def reset() -> None:
    """Rebuilds the sample company only. Real companies and accounts are untouched."""
    warm_runs()
    with lock:
        accounts.seed_demo()
        for paper in db.campaigns.list():
            if paper.get("org_id", accounts.DEMO_ORG) == accounts.DEMO_ORG:
                delete_paper(paper["id"])
        campaigns.create({
            "title": "Java Backend Developer", "brief": BRIEF, "cities": "Mumbai, Pune", "mode": "Hybrid", "employment": "Full-time",
            "salary_min": 6, "salary_max": 9, "openings": 10, "shortlist_size": 2, "minutes": 45, "ai_allowed": True,
            "eligibility": "Final-year students and graduates",
        }, repo.org(accounts.DEMO_ORG), cid=DEMO_ID)
        audit.record(DEMO_ID, "simulation", "demo.reset", "Synthetic candidates loaded")
    for _ in campaigns.prepare(DEMO_ID, fresh=False):
        pass
    campaigns.publish(DEMO_ID, dict(rules.DEFAULT_RUBRIC))
    add_cohort(DEMO_ID, fixed_aliases=True)
