"""Pure business rules: marking, baseline, gates. No I/O, no framework."""
import re

CRITERIA = {
    "correctness": {"label": "Works correctly", "by": "tests", "groups": ("public", "correctness")},
    "performance": {"label": "Handles load", "by": "tests", "groups": ("performance",)},
    "edge": {"label": "Handles odd input", "by": "tests", "groups": ("edge",)},
    "mutation": {"label": "Adapts to change", "by": "tests", "groups": ("mutation",)},
    "quality": {"label": "Readable and safe", "by": "examiner", "groups": ()},
    "explanation": {"label": "Explains the work", "by": "examiner", "groups": ()},
}
DEFAULT_RUBRIC = {"correctness": 35, "performance": 20, "edge": 10, "mutation": 15, "quality": 15, "explanation": 5}
HUMAN = tuple(k for k, c in CRITERIA.items() if c["by"] == "examiner")

# The only fields that may ever reach marking. Everything else is dropped.
SCORING_FIELDS = ("code", "final_code", "explanation")

COLLEGE_WEIGHT = {"well_known": 1.0, "other": 0.7, "unranked": 0.5}


def valid_rubric(rubric: dict) -> bool:
    return set(rubric) == set(CRITERIA) and all(isinstance(v, int) and 0 <= v <= 100 for v in rubric.values()) and sum(rubric.values()) == 100


def scoring_input(record: dict) -> dict:
    return {k: record.get(k, "") for k in SCORING_FIELDS}


def share_passed(tests: list[dict], groups: tuple[str, ...]) -> tuple[int, int]:
    chosen = [t for t in tests if t["group"] in groups]
    return sum(t["status"] == "pass" for t in chosen), len(chosen)


def mark(rubric: dict, base_tests: list[dict], final_tests: list[dict], human: dict) -> dict:
    """Marks per criterion. A missing human mark stays None; it is never treated as zero."""
    rows, total, complete = [], 0.0, True
    for key, c in CRITERIA.items():
        row = {"key": key, "label": c["label"], "by": c["by"], "max": rubric[key]}
        if c["by"] == "tests":
            tests = final_tests if key == "mutation" else base_tests
            passed, count = share_passed(tests, c["groups"])
            row |= {"value": round(rubric[key] * passed / count, 1) if count else None, "passed": passed, "count": count}
        else:
            h = human.get(key, {})
            ratio = h.get("confirmed")
            row |= {
                "value": None if ratio is None else round(rubric[key] * ratio, 1),
                "proposed": None if h.get("proposed") is None else round(rubric[key] * h["proposed"], 1),
                "reason": h.get("reason", ""), "checks": h.get("checks", []),
            }
        if row["value"] is None:
            complete = False
        else:
            total += row["value"]
        rows.append(row)
    return {"rows": rows, "total": round(total, 1), "complete": complete}


def quality_checks(code: str) -> list[dict]:
    """A5's deterministic checklist. It proposes in pencil; an examiner confirms in ink."""
    body = re.sub(r"//[^\n]*|/\*[\s\S]*?\*/", "", code)
    methods = re.split(r"\n    (?=(?:public|private|protected|static)\b[^;=\n]*\()", body)[1:]
    longest = max((m.count("\n") for m in methods), default=0)
    return [
        {"ok": not re.search(r"sku\(\)\s*==\s*\w+\.sku\(\)", body), "text": "Compares text by value, not by reference"},
        {"ok": "(int)" not in body and not re.search(r"\bint sum\b", body), "text": "Keeps money in long, with no narrowing"},
        {"ok": "IllegalArgumentException" in body, "text": "Rejects bad input clearly"},
        {"ok": "static final" in body, "text": "Names its constants"},
        {"ok": 0 < longest <= 24, "text": f"Keeps methods short (longest is {longest} lines)"},
    ]


def baseline_score(identity: dict) -> float:
    """Deliberately simple prestige filter, used only as a labelled comparison."""
    return round(60 * COLLEGE_WEIGHT[identity["college_tier"]] + 40 * identity["cgpa"] / 10, 1)


PRESTIGE = [
    (r"\btier[\s-]?(?:1|one|i)\b(?:\s+(?:college|institute|university)s?)?", "College rank does not show skill"),
    (r"\b(?:only\s+)?(?:IITs?|NITs?|BITS|IIITs?)(?:\s*(?:/|,|or|and)\s*(?:IITs?|NITs?|BITS|IIITs?))*(?:\s+(?:only|graduates?|preferred))*", "Named colleges are a pedigree filter"),
    (r"\b(?:top|premier|reputed|reputable|elite)\s+(?:college|institute|university|engineering college)s?", "College reputation does not show skill"),
    (r"\b(?:minimum\s+|min\.?\s+)?(?:CGPA|GPA|percentage)\s*(?:of|above|>=?|:)?\s*(?:\d+(?:\.\d+)?)?%?\s*(?:and above|or above|\+)?", "Marks stay hidden until the work is marked"),
    (r"\b(?:young|energetic|male|female|unmarried|bachelor boys?)\b", "Personal traits are not job skills"),
    (r"\b(?:excellent|fluent|flawless|native)\s+English\b", "Accent and polish are not tested by this role"),
]

SKILLS = {
    "java": ("Java", r"\bjava\b(?!script)"),
    "debugging": ("Debugging", r"\b(?:debug\w*|fix\w*|troubleshoot\w*|incidents?|production issues?)\b"),
    "api": ("API contracts", r"\b(?:rest|apis?|endpoints?|backend)\b"),
    "performance": ("Performance", r"\b(?:performan\w+|scal\w+|latency|load|traffic)\b"),
    "edge_cases": ("Edge cases", r"\b(?:reliab\w+|edge cases?|test\w*|quality|payments?)\b"),
    "change": ("Changing requirements", r"\b(?:fast[- ]paced|chang\w+|iterat\w+|agile)\b"),
    "sql": ("SQL", r"\bsql\b|\bpostgres\w*\b|\bmysql\b"),
    "spring": ("Spring Boot", r"\bspring(?:\s*boot)?\b"),
    "react": ("React", r"\breact\b"),
    "python": ("Python", r"\bpython\b"),
    "devops": ("DevOps", r"\b(?:docker|kubernetes|aws|devops)\b"),
}


def find_prestige(text: str) -> list[dict]:
    hits: list[dict] = []
    for pattern, why in PRESTIGE:
        for m in re.finditer(pattern, text, re.I):
            start, end = m.start(), m.start() + len(m.group().rstrip())
            if end > start and not any(h["start"] < end and start < h["end"] for h in hits):
                hits.append({"start": start, "end": end, "text": text[start:end], "why": why})
    return sorted(hits, key=lambda h: h["start"])


def without_sentences(text: str, hits: list[dict]) -> str:
    """Drops every sentence that holds a pedigree filter, so what remains still reads well."""
    kept = [m.group().strip() for m in re.finditer(r"(?:[^.!?]|[.](?=\d))+[.!?]*", text)
            if not any(h["start"] < m.end() and m.start() < h["end"] for h in hits)]
    return " ".join(k for k in kept if k)


def find_skills(text: str) -> list[dict]:
    return [{"id": k, "label": label} for k, (label, rx) in SKILLS.items() if re.search(rx, text, re.I)]
