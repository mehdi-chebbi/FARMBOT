from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Form, HTTPException, status
from pydantic import BaseModel

from app.services.plant_health_analyzer_service import (
    PlantAnalysisError,
    PlantHealthAnalyzer,
)


router = APIRouter()


class PredictionResponse(BaseModel):
    explanation: str


def get_analyzer() -> PlantHealthAnalyzer:
    return PlantHealthAnalyzer()


@router.post("/prediction/maladie", response_model=PredictionResponse)
def predict_disease(
    crop_type: str = Form(...),
    growth_stage: str | None = Form(None),
    air_temperature: str | None = Form(None),
    humidity: str | None = Form(None),
    planting_date: str | None = Form(None),
    harvesting_date: str | None = Form(None),
    area_hectares: str | None = Form(None),
    irrigation_type: str | None = Form(None),
    system_language: str = Form("english"),
    analyzer: PlantHealthAnalyzer = Depends(get_analyzer),
) -> PredictionResponse:
    details = (
        f"Assess disease risk for this crop using only the supplied dataset. "
        f"Planting date: {planting_date or 'unknown'}. "
        f"Harvesting date: {harvesting_date or 'unknown'}. "
        f"Area: {area_hectares or 'unknown'} hectares. "
        f"Irrigation type: {irrigation_type or 'unknown'}. "
        f"Reply in {system_language}."
    )

    try:
        explanation, _ = analyzer.analyze_plant(
            session_id=f"prediction-{uuid.uuid4()}",
            user_id="prediction",
            user_text=details,
            crop_type=crop_type,
            growth_stage=growth_stage,
            air_temperature=_optional_float(air_temperature),
            humidity=_optional_float(humidity),
        )
        return PredictionResponse(explanation=explanation)
    except (PlantAnalysisError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Disease prediction provider failed.",
        ) from exc


def _optional_float(value: str | None) -> float | None:
    if value in (None, ""):
        return None
    try:
        return float(value)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid numeric value: {value}",
        ) from exc
