import secrets

import pytest

PAPER = {"title": "Java intern", "brief": "Java intern to debug our payment APIs and fix them.", "cities": "Pune", "mode": "Remote", "employment": "Internship", "salary_min": 2, "salary_max": 3, "openings": 2, "shortlist_size": 1, "minutes": 40, "ai_allowed": False, "eligibility": "Current students"}
RUBRIC = {"correctness": 35, "performance": 20, "edge": 10, "mutation": 15, "quality": 15, "explanation": 5}


@pytest.fixture
def person():
    return {"name": "Test Person", "email": f"{secrets.token_hex(4)}@example.invalid", "password": secrets.token_hex(8)}


def test_sign_up_sign_out_sign_in(client, session, person):
    me = session("sign-up", person)
    assert me("GET", "/auth/me").json()["role"] == "student"
    assert client.post("/api/v1/auth/sign-up", json=person).status_code == 409
    assert me("POST", "/auth/sign-out").status_code == 204
    assert me("GET", "/auth/me").status_code == 401
    again = session("sign-in", {"email": person["email"].upper(), "password": person["password"]})
    assert "password" not in again("GET", "/auth/me").text


def test_wrong_passwords_are_slowed_down(client, session, person):
    session("sign-up", person)
    codes = [client.post("/api/v1/auth/sign-in", json={"email": person["email"], "password": "wrong"}).status_code for _ in range(6)]
    assert codes == [401] * 5 + [429]


def test_sample_accounts_have_no_password_login(client):
    assert client.post("/api/v1/auth/sign-in", json={"email": "company@demo.invalid", "password": ""}).status_code == 401


def test_nobody_can_sign_up_as_reviewer(client, person):
    assert client.post("/api/v1/auth/sign-up", json=person | {"role": "admin"}).status_code == 422


def test_password_change_ends_other_sessions(session, person):
    first = session("sign-up", person)
    second = session("sign-in", {"email": person["email"], "password": person["password"]})
    assert first("PUT", "/auth/password", json={"current": "nope", "new": secrets.token_hex(8)}).status_code == 400
    assert first("PUT", "/auth/password", json={"current": person["password"], "new": secrets.token_hex(8)}).status_code == 204
    assert first("GET", "/auth/me").status_code == 200 and second("GET", "/auth/me").status_code == 401


def test_companies_are_separate_and_need_verification(session, as_role, person):
    mine = session("sign-up", person | {"role": "company", "company": "Tekdi Foods"})
    assert mine("GET", "/company/papers").json() == []
    for method, path in (("GET", ""), ("GET", "/booklets"), ("GET", "/booklets/B-202"), ("GET", "/shortlist"), ("POST", "/prepare"), ("GET", "/booklets/B-202/identity")):
        assert mine(method, f"/company/papers/java-backend{path}").status_code == 404
    cid = mine("POST", "/company/papers", json=PAPER).json()["id"]
    mine("POST", f"/company/papers/{cid}/prepare")
    publish = lambda: mine("POST", f"/company/papers/{cid}/publish", json={"rubric": RUBRIC})
    assert publish().status_code == 403
    assert as_role("company")("GET", f"/company/papers/{cid}").status_code == 404
    org = mine("GET", "/auth/me").json()["org"]["id"]
    assert as_role("admin")("POST", f"/admin/companies/{org}/verify", json={"status": "verified", "reason": "Website checked"}).status_code == 200
    assert publish().status_code == 200
    assert as_role("admin")("POST", "/admin/reset").status_code == 204
    assert mine("GET", f"/company/papers/{cid}").status_code == 200  # the demo reset leaves real companies alone


def test_invitation_joins_a_team_once(client, session, person):
    owner = session("sign-up", person | {"role": "company", "company": "Tekdi Foods"})
    token = owner("POST", "/team/invites").json()["token"]
    assert client.get(f"/api/v1/invites/{token}").json()["org_name"] == "Tekdi Foods"
    mate = {"name": "Team Mate", "email": f"{secrets.token_hex(4)}@example.invalid", "password": secrets.token_hex(8), "invite_token": token}
    joined = session("sign-up", mate)("GET", "/auth/me").json()
    assert joined["role"] == "company" and joined["org"]["name"] == "Tekdi Foods"
    assert client.post("/api/v1/auth/sign-up", json=mate | {"email": "x@example.invalid"}).status_code == 404
    assert len(owner("GET", "/team").json()) == 2
