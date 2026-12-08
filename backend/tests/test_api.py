from collections.abc import Generator
from datetime import date, datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app import models
from app.main import app


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=test_engine)
    test_session = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)

    def override_get_db() -> Generator[Session, None, None]:
        db = test_session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    test_client = TestClient(app)
    yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


def test_assignment_crud_and_filters(client: TestClient) -> None:
    payload = {
        "title": "Build an API",
        "subject": "Computer Science",
        "description": "Create the first endpoint",
        "due_date": "2026-12-10",
        "priority": "high",
        "status": "pending",
    }
    created = client.post("/api/assignments", json=payload)
    assert created.status_code == 201
    assignment_id = created.json()["id"]

    filtered = client.get("/api/assignments", params={"status": "pending", "priority": "high"})
    assert [item["id"] for item in filtered.json()] == [assignment_id]

    updated = client.put(
        f"/api/assignments/{assignment_id}",
        json={**payload, "status": "completed"},
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "completed"

    assert client.delete(f"/api/assignments/{assignment_id}").status_code == 204
    assert client.delete(f"/api/assignments/{assignment_id}").status_code == 404


def test_resources_validate_links_and_support_crud(client: TestClient) -> None:
    payload = {
        "title": "SQL tutorial",
        "subject": "Database Systems",
        "description": "A useful guide",
        "url": "https://example.com/sql",
    }
    assert client.post("/api/resources", json={**payload, "url": "javascript:alert(1)"}).status_code == 422

    created = client.post("/api/resources", json=payload)
    assert created.status_code == 201
    resource_id = created.json()["id"]
    assert client.get("/api/resources", params={"search": "SQL", "type": "Document"}).json()[0]["id"] == resource_id
    assert client.put(f"/api/resources/{resource_id}", json={**payload, "title": "SQL reference"}).json()["title"] == "SQL reference"
    assert client.delete(f"/api/resources/{resource_id}").status_code == 204


def test_resource_creation_timestamp_preserves_kolkata_calendar_date(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    class FrozenDateTime(datetime):
        @classmethod
        def now(cls, tz: timezone | None = None) -> datetime:
            created_at = cls(2026, 12, 7, 20, 38, tzinfo=timezone.utc)
            return created_at if tz is None else created_at.astimezone(tz)

    monkeypatch.setattr(models, "datetime", FrozenDateTime)
    created = client.post(
        "/api/resources",
        json={
            "title": "Notes created near midnight",
            "subject": "Math",
            "description": "",
            "url": "https://example.com/notes",
        },
    )

    assert created.status_code == 201
    timestamp = datetime.fromisoformat(created.json()["created_at"].replace("Z", "+00:00"))
    assert timestamp == datetime(2026, 12, 7, 20, 38, tzinfo=timezone.utc)
    kolkata = timezone(timedelta(hours=5, minutes=30))
    assert timestamp.astimezone(kolkata).date() == date(2026, 12, 8)


def test_dashboard_statistics_are_database_backed(client: TestClient) -> None:
    today = date.today().isoformat()
    assignment = {
        "title": "Due soon",
        "subject": "Math",
        "description": "",
        "due_date": today,
        "priority": "medium",
        "status": "pending",
    }
    client.post("/api/assignments", json=assignment)
    client.post("/api/assignments", json={**assignment, "title": "In progress", "status": "in_progress"})
    client.post("/api/assignments", json={**assignment, "title": "Finished", "status": "completed"})
    client.post(
        "/api/resources",
        json={"title": "Notes", "subject": "Math", "description": "", "url": "https://example.com"},
    )

    stats = client.get("/api/dashboard")
    assert stats.status_code == 200
    assert stats.json()["pending_assignments"] == 1
    assert stats.json()["in_progress_assignments"] == 1
    assert stats.json()["completed_assignments"] == 1
    assert stats.json()["total_assignments"] == 3
    assert stats.json()["due_this_week"] == 2
    assert stats.json()["total_resources"] == 1
    assert len(stats.json()["upcoming_deadlines"]) == 2
    assert len(stats.json()["recent_resources"]) == 1


def test_production_origin_is_allowed(client: TestClient) -> None:
    origin = "https://campus-hub-tarak-d.vercel.app"

    response = client.get("/api/dashboard", headers={"Origin": origin})
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
    assert response.headers["access-control-allow-credentials"] == "true"

    preflight = client.options(
        "/api/dashboard",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers["access-control-allow-origin"] == origin
    assert "GET" in preflight.headers["access-control-allow-methods"]
