import logging
from io import BytesIO

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from starlette.concurrency import run_in_threadpool

from .auth import require_supabase_user
from .providers import ProviderConfigurationError, ProviderError, digitalize_product
from .schemas import ProductDraft

logging.basicConfig(level=logging.INFO)

app = FastAPI(title="KalaSetu API", version="0.1.0")

MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_AUDIO_BYTES = 25 * 1024 * 1024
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


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/v1/products/digitalize", response_model=ProductDraft)
async def digitalize(
    image: UploadFile = File(...),
    audio: UploadFile = File(...),
    language_code: str = Form("unknown"),
    _user_id: str = Depends(require_supabase_user),
) -> ProductDraft:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=422, detail="Unsupported language_code.")

    image_data = await read_upload(image, MAX_IMAGE_BYTES, "Image")
    image_mime_type = validate_image(image_data, image.content_type)
    if audio.content_type not in SUPPORTED_AUDIO_TYPES:
        raise HTTPException(status_code=415, detail="Use a supported audio format.")
    audio_data = await read_upload(audio, MAX_AUDIO_BYTES, "Audio")

    try:
        result = await run_in_threadpool(
            digitalize_product,
            image_data,
            image_mime_type,
            audio_data,
            audio.content_type,
            language_code,
        )
    except ProviderConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return ProductDraft(**result)
