"""Small, single-purpose steps. They return proposals and never publish, score or reject."""
from concurrent.futures import ThreadPoolExecutor

from pydantic import BaseModel

from app.agents.state import PaperState
from app.domain import rules, task
from app.infrastructure import java_runner
from app.integrations import llm


class RequirementReply(BaseModel):
    skill_ids: list[str]
    questions: list[str]


class InterviewReply(BaseModel):
    questions: list[str]


def requirement(state: PaperState) -> str:
    brief = state["brief"]
    state["strikes"] = rules.find_prestige(brief)
    state["skills"] = rules.find_skills(brief)
    state["questions"], state["source"] = [], "rules"
    reply = llm.ask("requirement.v1.yaml", f"<brief>{brief}</brief>", RequirementReply, skill_ids=", ".join(rules.SKILLS))
    if reply:
        state["source"] = "claude"
        state["skills"] = [{"id": i, "label": rules.SKILLS[i][0]} for i in dict.fromkeys(reply.skill_ids) if i in rules.SKILLS]
        state["questions"] = reply.questions[:3]
    n = len(state["strikes"])
    return f"Found {len(state['skills'])} skills. " + (f"Struck out {n} pedigree filter{'s' if n != 1 else ''}." if n else "No pedigree filters found.")


def plan(state: PaperState) -> str:
    m = state["minutes"]
    change, explain = max(5, round(m * 0.25)), max(3, round(m * 0.1))
    state["sections"] = [
        {"name": "Repair the broken checkout", "minutes": m - change - explain},
        {"name": "Handle a change request", "minutes": change},
        {"name": "Explain the work", "minutes": explain},
    ]
    state["uncovered"] = [s["label"] for s in state["skills"] if s["id"] not in task.COVERS]
    gap = f" Not tested: {', '.join(state['uncovered'])}." if state["uncovered"] else ""
    return f"Three sections in {m} minutes.{gap}"


def select_task(state: PaperState) -> str:
    if "java" not in {s["id"] for s in state["skills"]}:
        state["task"] = {}
        return "No validated task matches this role. The catalogue has Java only."
    state["task"] = {"id": task.TASK_ID, "title": task.TEXT["en"]["title"], "public_tests": 4, "hidden_tests": len(task.TEST_LABELS) - 4}
    return f"Chose “{state['task']['title']}” with {len(task.TEST_LABELS)} tests."


def validate(state: PaperState) -> str:
    """Actually runs four programs. A paper that cannot tell them apart is not usable."""
    if not state["task"]:
        state["validation"], state["valid"] = [], False
        return "Nothing to validate."
    programs = {
        "Reference solution passes everything": ("seeds/B.mutation", lambda f: not f),
        "Broken starter code fails": ("Checkout", lambda f: "no_coupon" in f),
        "A one-line patch is caught": ("seeds/A.mutation", lambda f: {"merge_lines", "large_order"} <= f),
        "A slow solution is caught": ("seeds/C.mutation", lambda f: "cart_60k" in f),
    }
    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(lambda p: java_runner.run(task.source(p[0]), fresh=state["fresh"]), programs.values()))
    state["validation"] = []
    for (name, (_, expect)), result in zip(programs.items(), results):
        failed = {t["id"] for t in result["tests"] if t["status"] != "pass"}
        state["validation"].append({
            "name": name, "ok": result["status"] == "ok" and expect(failed),
            "passed": len(result["tests"]) - len(failed), "count": len(result["tests"]),
        })
    state["valid"] = all(v["ok"] for v in state["validation"])
    return "All four check programs behaved as expected." if state["valid"] else "A check program gave the wrong result. Do not publish."


def follow_up(code: str, failed: list[str]) -> dict:
    reply = llm.ask("interview.v1.yaml", f"<code>{code}</code>", InterviewReply)
    if reply and reply.questions:
        return {"source": "claude", "questions": reply.questions[:2]}
    chosen = [task.QUESTIONS[f] for f in failed if f in task.QUESTIONS] + task.DEFAULT_QUESTIONS
    return {"source": "rules", "questions": chosen[:2]}
