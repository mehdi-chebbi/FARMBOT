from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Optional


class TranscriptionResponse(BaseModel):
    success: bool = True
    transcription: str = Field(..., description="Plain text transcription")
    duration_ms: Optional[int] = Field(None, description="Duration in milliseconds, if returned by provider")
    language: Optional[str] = None


class ErrorResponse(BaseModel):
    success: bool = False
    error: str