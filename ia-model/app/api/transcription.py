from __future__ import annotations
from typing import Annotated
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from app.services.transcription_service import TranscribeAudio, TranscriptionError
from app.models.transcription import (
    TranscriptionResponse,
    ErrorResponse, 
)
from app.utils.storage import save_audio
from app.core.logger import logger


router = APIRouter()


def get_transcriber() -> TranscribeAudio:
    """Factory to provide a TranscribeAudio instance."""
    return TranscribeAudio()


@router.post("/audio/transcribe",response_model=TranscriptionResponse, responses={
        400: {"model": ErrorResponse},
        413: {"model": ErrorResponse},
        415: {"model": ErrorResponse},
        500: {"model": ErrorResponse},
    },
)
async def transcribe_audio(
    file: Annotated[UploadFile, File(..., description="Audio file to transcribe")],
    transcriber: TranscribeAudio = Depends(get_transcriber),
):
    """
    Upload an audio file and get its transcription.
    """

    try:
        file_path = save_audio(file)
    except RuntimeError as exc:
        detail = str(exc).lower()
        if "too large" in detail:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=str(exc),
            )
        if "unsupported file type" in detail:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail=str(exc),
            )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    try:
        payload = transcriber.transcribe(
            file_path=file_path,
        )

        if not payload:
            logger.warning("Provider returned no text; payload=%s", payload)
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content=TranscriptionResponse(
                    success=True,
                    transcription=payload,
                ).model_dump(),
            )

        return TranscriptionResponse(
            success=True,
            transcription=payload,
        )

    except TranscriptionError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )
    except Exception as exc:
        logger.exception("Unexpected error during transcription: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )