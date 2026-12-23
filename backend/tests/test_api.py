import pytest
from app import create_app


@pytest.fixture
def client():
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        }
    )
    with app.test_client() as client:
        yield client


def test_register_login_and_complaint_flow(client):
    # Register citizen
    res = client.post(
        "/api/auth/register",
        json={"name": "Test Citizen", "email": "test@example.com", "password": "password123"},
    )
    assert res.status_code == 201
    token = res.get_json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create complaint
    res = client.post(
        "/api/complaints",
        headers=headers,
        data={
            "title": "Broken streetlight",
            "description": "Streetlight is completely dark near park",
            "category": "Broken Streetlights",
            "address": "Park Lane",
            "latitude": "28.6139",
            "longitude": "77.2090",
        },
    )
    assert res.status_code == 201
    cid = res.get_json()["complaint"]["id"]

    # Fetch complaint
    res = client.get(f"/api/complaints/{cid}")
    assert res.status_code == 200
    assert res.get_json()["complaint"]["title"] == "Broken streetlight"

    # Notifications
    res = client.get("/api/notifications", headers=headers)
    assert res.status_code == 200
    assert len(res.get_json()["notifications"]) == 1
