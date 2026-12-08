import logging

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .settings import settings

logger = logging.getLogger(__name__)
bearer_scheme = HTTPBearer(auto_error=False)


def require_supabase_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> str:
    if credentials is None:
        raise HTTPException(status_code=401, detail="A Supabase access token is required.")
    if not settings.supabase_url or not settings.supabase_anon_key:
        raise HTTPException(status_code=503, detail="Supabase authentication is not configured.")

    try:
        response = httpx.get(
            f"{settings.supabase_url.rstrip('/')}/auth/v1/user",
            headers={
                "apikey": settings.supabase_anon_key,
                "Authorization": f"Bearer {credentials.credentials}",
            },
            timeout=10,
        )
    except httpx.RequestError as exc:
        logger.exception("Supabase user verification request failed.")
        raise HTTPException(
            status_code=503,
            detail="Supabase authentication is temporarily unavailable.",
        ) from exc

    if response.status_code in (401, 403):
        raise HTTPException(status_code=401, detail="Supabase access token is invalid or expired.")
    try:
        response.raise_for_status()
        user = response.json()
    except (httpx.HTTPStatusError, ValueError) as exc:
        logger.exception("Supabase user verification returned an invalid response.")
        raise HTTPException(
            status_code=503,
            detail="Supabase authentication is temporarily unavailable.",
        ) from exc

    user_id = user.get("id") if isinstance(user, dict) else None
    if not isinstance(user_id, str):
        raise HTTPException(status_code=503, detail="Supabase returned an invalid user.")
    return user_id
