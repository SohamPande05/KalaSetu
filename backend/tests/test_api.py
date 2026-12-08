from io import BytesIO
from types import SimpleNamespace

from fastapi.testclient import TestClient
from fastapi.security import HTTPAuthorizationCredentials
from PIL import Image
import pytest

from app.auth import require_supabase_user
from app.main import app
from app.settings import settings

client = TestClient(app)


@pytest.fixture
def authenticated_client():
    app.dependency_overrides[require_supabase_user] = lambda: "test-user"
    yield client
    app.dependency_overrides.clear()


def make_jpeg() -> bytes:
    image = Image.new("RGB", (2, 2), color="white")
    buffer = BytesIO()
    image.save(buffer, format="JPEG")
    return buffer.getvalue()


def test_health_check() -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_digitalize_returns_validated_draft(monkeypatch, authenticated_client) -> None:
    expected = {
        "title": "Bamboo Basket",
        "title_native": "बांबूची टोपली",
        "category": "Home decor",
        "materials": ["Bamboo"],
        "description": "A handwoven bamboo basket.",
        "craft_story": "Woven by hand.",
        "technique": "Handwoven",
        "dimensions": "",
        "care_instructions": "",
        "transcript": "बांबूची टोपली हाताने विणली आहे.",
        "detected_language": "mr-IN",
    }
    monkeypatch.setattr("app.main.digitalize_product", lambda *args: expected)

    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", b"audio-bytes", "audio/mp4"),
        },
        data={"language_code": "mr-IN"},
    )

    assert response.status_code == 200
    assert response.json() == expected


def test_digitalize_rejects_invalid_image(authenticated_client) -> None:
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", b"not an image", "image/jpeg"),
            "audio": ("voice.m4a", b"audio-bytes", "audio/mp4"),
        },
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "Image file is invalid."


def test_digitalize_rejects_unsupported_language(authenticated_client) -> None:
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", b"audio-bytes", "audio/mp4"),
        },
        data={"language_code": "xx-XX"},
    )

    assert response.status_code == 422


def test_digitalize_requires_supabase_token() -> None:
    response = client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", b"audio-bytes", "audio/mp4"),
        },
    )

    assert response.status_code == 401


def test_supabase_user_verification_returns_user_id(monkeypatch) -> None:
    monkeypatch.setattr(settings, "supabase_url", "https://example.supabase.co")
    monkeypatch.setattr(settings, "supabase_anon_key", "public-test-key")
    calls = {}

    def fake_get(url, headers, timeout):
        calls.update(url=url, headers=headers, timeout=timeout)
        return SimpleNamespace(
            status_code=200,
            raise_for_status=lambda: None,
            json=lambda: {"id": "test-user"},
        )

    monkeypatch.setattr("app.auth.httpx.get", fake_get)
    credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials="user-token")

    user_id = require_supabase_user(credentials)

    assert user_id == "test-user"
    assert calls["url"] == "https://example.supabase.co/auth/v1/user"
    assert calls["headers"]["Authorization"] == "Bearer user-token"
