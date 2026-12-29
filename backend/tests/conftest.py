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
def as_role(client):
    def enter(role, **extra):
        token = client.post("/api/v1/enter", json={"role": role, **extra}).json()["token"]

        def call(method, path, **kw):
            return client.request(method, f"/api/v1{path}", headers={"Authorization": f"Bearer {token}"}, **kw)

        return call

    return enter
