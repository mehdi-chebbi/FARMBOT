from __future__ import annotations
from typing import Optional
from pydantic import BaseModel, Field


class PlantContext(BaseModel):
    """Contextual information about the plant/crop and environment."""
    crop_type: Optional[str] = Field(
        None,
        description="Plant/crop label",
    )
    growth_stage: Optional[str] = Field(
        None,
        description="Phase 1–4 or free text",
    )
    air_temperature: Optional[float] = Field(
        None,
        description="°C",
    )
    humidity: Optional[float] = Field(
        None,
        description="%",
    )
    text: Optional[str] = Field(
        None,
        description="User text describing symptoms/context",
    )


class PlantAnalysisResponse(BaseModel):
    """Response model for successful plant disease analysis."""
    success: bool = True
    session_id: str
    analysis: str
    disease_name: Optional[str] = None
    language: Optional[str] = None


class PlantAnalysisErrorResponse(BaseModel):
    """Response model for failed plant disease analysis."""
    success: bool = False
    error: str
