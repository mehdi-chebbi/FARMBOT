from __future__ import annotations
import base64
import os
from typing import Optional, Dict, Any
import httpx
from app.core.config import settings
from app.core.logger import logger


class TranscriptionError(RuntimeError):
    """Custom error for transcription failures."""
    pass


class TranscribeAudio:
    """
    Use a single client instance and expose a typed "transcribe" method.
    """

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.OPENROUTER_API_KEY

    def transcribe(
        self,
        file_path: str,
        *,
        model: Optional[str] = None,
        response_format: str = "verbose_json",
    ) -> Dict[str, Any]:
        """Transcribe a local audio file and return provider payload.

        Returns the raw dict so the API layer can format the response.
        """
        selected_model = model or settings.OPENROUTER_AUDIO_MODEL
        logger.info(
            "Transcribing of the file=%s",
            file_path,
        )

        try:
            with open(file_path, "rb") as f:
                encoded_audio = base64.b64encode(f.read()).decode("ascii")

            extension = os.path.splitext(file_path)[1].lstrip(".").lower()
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "X-Title": settings.OPENROUTER_APP_NAME,
            }
            if settings.OPENROUTER_APP_URL:
                headers["HTTP-Referer"] = settings.OPENROUTER_APP_URL

            response = httpx.post(
                f"{settings.OPENROUTER_BASE_URL.rstrip('/')}/audio/transcriptions",
                headers=headers,
                json={
                    "model": selected_model,
                    "input_audio": {
                        "data": encoded_audio,
                        "format": extension,
                    },
                },
                timeout=120.0,
            )
            response.raise_for_status()
            result = response.json()
            logger.info("Transcription completed successfully")
            return result.get("text", "")
        except Exception as exc:
            logger.exception("OpenRouter transcription failed: %s", exc)
            raise TranscriptionError(f"Failed to transcribe audio: {exc}") from exc
