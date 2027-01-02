from io import BytesIO
from types import SimpleNamespace

from fastapi.testclient import TestClient
from fastapi.security import HTTPAuthorizationCredentials
from PIL import Image
import pytest

from app.auth import require_supabase_user
from app.main import MAX_AUDIO_BYTES, app, digitalize_rate_limiter
from app.providers import ProviderConfigurationError, ProviderError
from app.settings import settings

client = TestClient(app)
VALID_M4A = b"\x00\x00\x00\x18ftypM4A \x00\x00\x00\x00"


@pytest.fixture
def authenticated_client():
    digitalize_rate_limiter.reset()
    app.dependency_overrides[require_supabase_user] = lambda: "test-user"
    yield client
    digitalize_rate_limiter.reset()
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
            "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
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
            "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
        },
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "Image file is invalid."


def test_digitalize_rejects_invalid_audio(authenticated_client) -> None:
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", b"not audio data", "audio/mp4"),
        },
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "Audio file is invalid or does not match its format."


def test_digitalize_rejects_oversized_audio(authenticated_client) -> None:
    oversized = VALID_M4A + (b"\x00" * (MAX_AUDIO_BYTES + 1))
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", oversized, "audio/mp4"),
        },
    )

    assert response.status_code == 413


def test_digitalize_rejects_unsupported_language(authenticated_client) -> None:
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
        },
        data={"language_code": "xx-XX"},
    )

    assert response.status_code == 422


def test_digitalize_requires_supabase_token() -> None:
    response = client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
        },
    )

    assert response.status_code == 401


def test_digitalize_surfaces_provider_errors(monkeypatch, authenticated_client) -> None:
    def fail_provider(*args):
        raise ProviderError("Speech transcription failed. Please try again.")

    monkeypatch.setattr("app.main.digitalize_product", fail_provider)
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
        },
    )

    assert response.status_code == 502


def test_digitalize_surfaces_missing_configuration(monkeypatch, authenticated_client) -> None:
    def fail_config(*args):
        raise ProviderConfigurationError("GEMINI_API_KEY is not configured.")

    monkeypatch.setattr("app.main.digitalize_product", fail_config)
    response = authenticated_client.post(
        "/api/v1/products/digitalize",
        files={
            "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
            "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
        },
    )

    assert response.status_code == 503


def test_cors_preflight_allows_expo_web_origin() -> None:
    response = client.options(
        "/api/v1/products/digitalize",
        headers={
            "Origin": "http://localhost:8081",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Authorization",
        },
    )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:8081"


def test_readiness_check_returns_boolean_flags_without_secrets(monkeypatch) -> None:
    monkeypatch.setattr(settings, "supabase_url", "https://example.supabase.co")
    monkeypatch.setattr(settings, "supabase_anon_key", "secret-anon-value")
    monkeypatch.setattr(settings, "sarvam_api_key", "")
    monkeypatch.setattr(settings, "gemini_api_key", "secret-gemini-value")

    response = client.get("/health/ready")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "degraded"
    assert payload["checks"] == {
        "supabase_configured": True,
        "sarvam_configured": False,
        "gemini_configured": True,
    }
    assert "secret-anon-value" not in response.text
    assert "secret-gemini-value" not in response.text


def test_security_headers_are_set(authenticated_client) -> None:
    response = authenticated_client.get("/health")
    assert response.headers.get("x-content-type-options") == "nosniff"
    assert response.headers.get("x-frame-options") == "DENY"
    assert response.headers.get("referrer-policy") == "no-referrer"


def test_digitalize_enforces_rate_limit(monkeypatch, authenticated_client) -> None:
    monkeypatch.setattr(digitalize_rate_limiter, "max_requests", 1)
    monkeypatch.setattr(digitalize_rate_limiter, "window_seconds", 60)
    monkeypatch.setattr(
        "app.main.digitalize_product",
        lambda *args: {
            "title": "Basket",
            "title_native": "",
            "category": "Home decor",
            "materials": [],
            "description": "",
            "craft_story": "",
            "technique": "",
            "dimensions": "",
            "care_instructions": "",
            "transcript": "test",
            "detected_language": "en-IN",
        },
    )
    files = {
        "image": ("craft.jpg", make_jpeg(), "image/jpeg"),
        "audio": ("voice.m4a", VALID_M4A, "audio/mp4"),
    }

    first = authenticated_client.post("/api/v1/products/digitalize", files=files)
    second = authenticated_client.post("/api/v1/products/digitalize", files=files)

    assert first.status_code == 200
    assert first.headers.get("cache-control") == "no-store"
    assert second.status_code == 429
    assert second.headers.get("retry-after") is not None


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
