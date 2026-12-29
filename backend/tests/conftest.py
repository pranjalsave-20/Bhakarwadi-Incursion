import os
import tempfile

os.environ["DATA_DIR"] = tempfile.mkdtemp(prefix="skillproof-test-")
os.environ["ANTHROPIC_API_KEY"] = ""  # tests never call a paid service

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import simulation


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def fresh(client):
    simulation.reset()


@pytest.fixture
def session(client):
    """Signs in through the API and returns a caller that carries only that session."""
    def enter(path, body):
        reply = client.post(f"/api/v1/auth/{path}", json=body)
        assert reply.is_success, reply.text
        cookie = f"skillproof_session={reply.cookies['skillproof_session']}"
        client.cookies.clear()

        def call(method, path, **kw):
            return client.request(method, f"/api/v1{path}", headers={"Cookie": cookie}, **kw)

        return call

    return enter


@pytest.fixture
def as_role(session):
    seats = {"company": "company", "admin": "reviewer", "student": "candidate"}
    return lambda role, seat=None: session("demo", {"key": seat or seats[role]})
