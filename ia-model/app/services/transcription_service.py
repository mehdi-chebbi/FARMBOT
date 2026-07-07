from __future__ import annotations
from typing import Optional, Dict, Any
from groq import Groq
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
        self.client = Groq(api_key=api_key or settings.GROQ_API_KEY)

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
        selected_model = model or settings.GROQ_AUDIO_MODEL_NAME
        logger.info(
            "Transcribing of the file=%s",
            file_path,
        )

        try:
            with open(file_path, "rb") as f:
                result = self.client.audio.transcriptions.create(
                    file=f,
                    model=selected_model,
                    response_format=response_format,
                )
            logger.info("Transcription completed successfully")
            return result.text
        except Exception as exc:
            logger.exception("Groq transcription failed: %s", exc)
            raise TranscriptionError(f"Failed to transcribe audio: {exc}") from exc
