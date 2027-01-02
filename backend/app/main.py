import logging
import time
from io import BytesIO

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
from starlette.concurrency import run_in_threadpool

from .auth import require_supabase_user
from .providers import ProviderConfigurationError, ProviderError, digitalize_product
from .rate_limit import SlidingWindowRateLimiter
from .schemas import ProductDraft
from .settings import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="KalaSetu API", version="0.1.0")
if settings.environment.lower() == "production" and "*" in settings.cors_origins_list:
    logger.warning("CORS_ALLOWED_ORIGINS contains '*' in production; restrict to known origins.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

digitalize_rate_limiter = SlidingWindowRateLimiter(
    max_requests=settings.rate_limit_requests,
    window_seconds=settings.rate_limit_window_seconds,
)


@app.middleware("http")
async def security_and_access_log_middleware(request: Request, call_next):
    started = time.monotonic()
    response = await call_next(request)
    duration_ms = int((time.monotonic() - started) * 1000)

    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    if request.url.path.startswith("/api/"):
        response.headers.setdefault("Cache-Control", "no-store")

    # Log only safe operational metadata (never headers, tokens, bodies, or media).
    logger.info(
        "%s %s -> %s (%dms)",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    return response

MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_AUDIO_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000
SUPPORTED_AUDIO_TYPES = {
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav",
    "audio/mp4",
    "audio/aac",
    "audio/ogg",
    "audio/webm",
    "audio/flac",
    "audio/3gpp",
}
SUPPORTED_LANGUAGES = {
    "unknown",
    "as-IN",
    "bn-IN",
    "brx-IN",
    "doi-IN",
    "en-IN",
    "gu-IN",
    "hi-IN",
    "kn-IN",
    "kok-IN",
    "ks-IN",
    "mai-IN",
    "ml-IN",
    "mni-IN",
    "mr-IN",
    "ne-IN",
    "od-IN",
    "pa-IN",
    "sa-IN",
    "sat-IN",
    "sd-IN",
    "ta-IN",
    "te-IN",
    "ur-IN",
}
IMAGE_MIME_TYPES = {
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}


async def read_upload(file: UploadFile, limit: int, label: str) -> bytes:
    data = await file.read(limit + 1)
    if not data:
        raise HTTPException(status_code=422, detail=f"{label} file is empty.")
    if len(data) > limit:
        raise HTTPException(status_code=413, detail=f"{label} file exceeds the size limit.")
    return data


def validate_image(data: bytes, content_type: str | None) -> str:
    try:
        with Image.open(BytesIO(data)) as image:
            image_format = image.format
            width, height = image.size
            if width * height > MAX_IMAGE_PIXELS:
                raise HTTPException(status_code=413, detail="Image dimensions exceed the limit.")
            image.verify()
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(status_code=422, detail="Image file is invalid.") from exc

    actual_mime_type = IMAGE_MIME_TYPES.get(image_format or "")
    if actual_mime_type is None or content_type != actual_mime_type:
        raise HTTPException(status_code=415, detail="Use a valid JPEG, PNG, or WebP image.")
    return actual_mime_type


def validate_audio_signature(data: bytes, content_type: str) -> None:
    header = data[:16]
    is_valid = False
    if content_type == "audio/webm":
        is_valid = header.startswith(b"\x1a\x45\xdf\xa3")
    elif content_type in ("audio/mp4", "audio/3gpp"):
        is_valid = len(header) >= 8 and header[4:8] == b"ftyp"
    elif content_type == "audio/mpeg":
        is_valid = header.startswith(b"ID3") or (
            len(header) >= 2 and header[0] == 0xFF and (header[1] & 0xE0) == 0xE0
        )
    elif content_type in ("audio/wav", "audio/x-wav"):
        is_valid = len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WAVE"
    elif content_type == "audio/ogg":
        is_valid = header.startswith(b"OggS")
    elif content_type == "audio/flac":
        is_valid = header.startswith(b"fLaC")
    elif content_type == "audio/aac":
        is_valid = (
            (len(header) >= 2 and header[0] == 0xFF and (header[1] & 0xF0) == 0xF0)
            or (len(header) >= 8 and header[4:8] == b"ftyp")
        )

    if not is_valid:
        raise HTTPException(status_code=422, detail="Audio file is invalid or does not match its format.")


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/ready")
def readiness_check() -> dict[str, object]:
    """Operational readiness probe returning booleans only (never secrets)."""
    supabase_ok = bool(settings.supabase_url and settings.supabase_anon_key)
    sarvam_ok = bool(settings.sarvam_api_key)
    gemini_ok = bool(settings.gemini_api_key)
    return {
        "status": "ready" if (supabase_ok and sarvam_ok and gemini_ok) else "degraded",
        "environment": settings.environment,
        "checks": {
            "supabase_configured": supabase_ok,
            "sarvam_configured": sarvam_ok,
            "gemini_configured": gemini_ok,
        },
    }


@app.post("/api/v1/products/digitalize", response_model=ProductDraft)
async def digitalize(
    image: UploadFile = File(...),
    audio: UploadFile = File(...),
    language_code: str = Form("unknown"),
    user_id: str = Depends(require_supabase_user),
) -> ProductDraft:
    allowed, retry_after = digitalize_rate_limiter.check(user_id)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail="Too many AI draft requests. Please wait a moment and try again.",
            headers={"Retry-After": str(retry_after)},
        )

    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=422, detail="Unsupported language_code.")

    image_data = await read_upload(image, MAX_IMAGE_BYTES, "Image")
    image_mime_type = validate_image(image_data, image.content_type)
    raw_audio_type = (audio.content_type or "").split(";", 1)[0].strip().lower()
    if raw_audio_type not in SUPPORTED_AUDIO_TYPES:
        raise HTTPException(status_code=415, detail="Use a supported audio format.")
    audio_data = await read_upload(audio, MAX_AUDIO_BYTES, "Audio")
    validate_audio_signature(audio_data, raw_audio_type)

    try:
        result = await run_in_threadpool(
            digitalize_product,
            image_data,
            image_mime_type,
            audio_data,
            raw_audio_type,
            language_code,
        )
    except ProviderConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return ProductDraft(**result)
