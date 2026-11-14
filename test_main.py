import os

os.environ["DATABASE_URL"] = "sqlite://"

from fastapi.testclient import TestClient
from Main import app


def test_read_main():
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        assert "German Bureaucracy Helper" in response.text


def test_guides_are_seeded():
    with TestClient(app) as client:
        response = client.get("/guides")
        assert response.status_code == 200
        assert response.json()["count"] == 5
