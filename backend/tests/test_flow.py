import json

from app.domain import rules, task
from app.infrastructure import java_runner

P = "/company/papers/java-backend"
WHO = {"name": "Tanvi Phalke", "email": "tanvi@example.invalid", "college": "Test College", "college_tier": "other", "degree": "B.E. 2026", "cgpa": 7.9}


def settle(as_role):
    company, admin = as_role("company"), as_role("admin")
    for criterion, value in (("quality", 9), ("explanation", 4)):
        assert company("POST", f"{P}/booklets/C-303/marks", json={"criterion": criterion, "value": value, "reason": "Checked the code"}).status_code == 200
    case = admin("GET", "/admin/papers/java-backend").json()["cases"][0]
    assert admin("POST", f"/admin/cases/{case['id']}/decide", json={"decision": "cleared", "reason": "Too early to decide"}).status_code == 409
    assert admin("POST", f"/admin/cases/{case['id']}/ask").json()["status"] == "in_review"
    assert admin("POST", f"/admin/cases/{case['id']}/decide", json={"decision": "cleared", "reason": "Only a comment differs"}).status_code == 200
    report = admin("POST", "/admin/papers/java-backend/fairness").json()
    assert report["passed"], report
    return company, admin


def test_blind_shortlist_beats_resume_order(as_role):
    company, _ = settle(as_role)
    locked = company("POST", f"{P}/lock", json={"reason": "Marks and cases reviewed"}).json()
    assert [r["alias"] for r in locked["ranked"]] == ["B-202", "C-303", "A-101"]
    c = locked["comparison"]
    assert c["resume_top"] == ["A-101", "C-303"] and c["entered"] == ["B-202"] and c["left"] == ["A-101"]
    assert c["blind_mean"] > c["resume_mean"]


def test_lock_needs_every_gate(as_role):
    r = as_role("company")("POST", f"{P}/lock", json={"reason": "Trying to skip review"})
    assert r.status_code == 409 and "flag" in r.json()["error"]["message"]


def test_identity_needs_lock_and_consent(as_role):
    company, _ = settle(as_role)
    url = f"{P}/booklets/B-202/identity"
    assert company("GET", url).status_code == 403
    company("POST", f"{P}/lock", json={"reason": "Marks and cases reviewed"})
    assert company("GET", url).status_code == 403
    assert company("POST", f"{P}/disclosures", json={"alias": "A-101", "purpose": "Interview"}).status_code == 403
    assert company("POST", f"{P}/disclosures", json={"alias": "B-202", "purpose": "Interview"}).status_code == 200
    student = as_role("student", "B")
    aid = student("GET", "/student/booklets").json()[0]["id"]
    student("POST", f"/student/booklets/{aid}/disclosure", json={"answer": "granted"})
    assert company("GET", url).json()["name"] == "Meenal Ghatge"
    student("POST", f"/student/booklets/{aid}/disclosure", json={"answer": "revoked"})
    assert company("GET", url).status_code == 403


def test_examiner_never_sees_identity(as_role):
    company = as_role("company")
    body = "".join(company("GET", f"{P}/booklets/{a}").text for a in ("A-101", "B-202", "C-303")) + company("GET", f"{P}/shortlist").text
    for word in ("Sarpotdar", "Meenal", "Faizan", "Latur", "example.invalid", "cgpa", "college", "subject", "demo-"):
        assert word.lower() not in body.lower()


def test_roles_are_separate(client, as_role):
    assert client.get("/api/v1/company/papers").status_code == 401
    assert as_role("student")("GET", "/company/papers").status_code == 403
    assert as_role("company")("GET", "/admin/papers").status_code == 403
    assert client.get("/api/v1/company/papers", headers={"Cookie": "skillproof_session=forged"}).status_code == 401


def test_student_sits_whole_paper(as_role):
    student, company = as_role("student"), as_role("company")
    b = student("POST", "/student/papers/java-backend/apply", json=WHO).json()
    base = f"/student/booklets/{b['id']}"
    assert as_role("student", "A")("GET", base).status_code == 403
    assert student("POST", f"{base}/start").json()["code"] == task.STARTER
    ran = student("POST", f"{base}/run", json={"code": task.STARTER}).json()
    assert {t["group"] for t in ran["tests"]} == {"public"}
    for name in ("seeds/B", "seeds/B.mutation"):
        code = task.source(name)
        student("PUT", f"{base}/draft", json={"code": code})
        done = student("POST", f"{base}/submit", json={"code": code, "explanation": "Reference compare"}).json()
    assert done["stage"] == "handed_in" and done["case"] is None and not done["marks"]["complete"]
    assert all(s["passed"] == len(s["evidence"]) for s in done["skills"])
    seen = company("GET", f"{P}/booklets/{b['alias']}").json()
    assert seen["tests"] and seen["follow_up"]["questions"] == task.DEFAULT_QUESTIONS


def test_unsaved_hand_in_opens_a_case(as_role):
    student = as_role("student")
    b = student("POST", "/student/papers/java-backend/apply", json=WHO).json()
    student("POST", f"/student/booklets/{b['id']}/start")
    student("POST", f"/student/booklets/{b['id']}/submit", json={"code": task.source("seeds/B")})
    done = student("POST", f"/student/booklets/{b['id']}/submit", json={"code": task.source("seeds/B.mutation")}).json()
    assert done["case"]["status"] == "open"


def test_new_paper_strikes_pedigree_and_validates(as_role):
    company = as_role("company")
    paper = {"title": "Java intern", "brief": "Java intern to debug our APIs. Only IIT/NIT graduates, CGPA above 8.5.", "cities": "Pune", "mode": "Remote", "employment": "Internship", "salary_min": 2, "salary_max": 3, "openings": 2, "shortlist_size": 1, "minutes": 40, "ai_allowed": False, "eligibility": "Current students"}
    cid = company("POST", "/company/papers", json=paper).json()["id"]
    events = [json.loads(l[6:]) for l in company("POST", f"/company/papers/{cid}/prepare").text.splitlines() if l.startswith("data: ")]
    result = events[-1]["paper"]
    assert result["valid"] and len(result["strikes"]) == 2
    assert company("POST", f"/company/papers/{cid}/publish", json={"rubric": rules.DEFAULT_RUBRIC | {"edge": 11}}).status_code == 400
    assert company("POST", f"/company/papers/{cid}/publish", json={"rubric": rules.DEFAULT_RUBRIC, "with_cohort": True}).status_code == 200
    assert company("POST", f"/company/papers/{cid}/publish", json={"rubric": rules.DEFAULT_RUBRIC}).status_code == 409
    assert len(company("GET", f"/company/papers/{cid}/booklets").json()) == 3


def test_candidates_read_a_clean_brief(client):
    brief = next(p for p in client.get("/api/v1/papers").json() if p["id"] == "java-backend")["brief"]
    assert brief == ("We need a Java backend developer who can debug production incidents and fix our REST APIs under real traffic. "
                     "You will own payments, write tests and work with SQL.")


def test_sandbox_blocks_escape():
    code = """import java.util.*;
public class Checkout { public record Line(String sku,int qty,long pricePaise){}
  static String attempt(java.util.concurrent.Callable<?> c){ try { c.call(); return "ALLOWED"; } catch (SecurityException e) { return "denied"; } catch (Exception e) { return e.getClass().getSimpleName(); } }
  public static long total(List<Line> c, String s) { throw new AssertionError(
    attempt(() -> new java.io.File(".").list()) + "," + attempt(() -> Runtime.getRuntime().exec("cmd /c dir")) + "," +
    attempt(() -> new java.net.Socket("127.0.0.1", 80)) + "," + attempt(() -> { System.exit(0); return 1; }) + "," + attempt(() -> System.getenv())); } }"""
    first = java_runner.run(code, ("public",))["tests"][0]
    assert first["message"] == "denied,denied,denied,denied,denied"


def test_compile_error_is_reported():
    r = java_runner.run("public class Checkout {", ("public",))
    assert r["status"] == "compile_error" and "Checkout.java:1" in r["output"]
