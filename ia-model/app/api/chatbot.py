from __future__ import annotations
import os
import uuid
from fastapi import (
    APIRouter,
    HTTPException,
    UploadFile,
    File,
    Form,
    Depends,
    status,
)
from app.services.plant_health_analyzer_service import (
    PlantHealthAnalyzer,
    PlantAnalysisError,
)
from app.utils.storage import save_image
from app.utils.parsing import safe_float, clean_string
from app.constants import IMAGE_EXTENSIONS
from app.core.logger import logger
from app.models.plant import (
    PlantAnalysisResponse,
    PlantAnalysisErrorResponse,
)

router = APIRouter()

def get_analyzer() -> PlantHealthAnalyzer:
    """Factory function to create a PlantHealthAnalyzer instance."""
    return PlantHealthAnalyzer()

@router.post("/chatbot/analyzer",
    response_model=PlantAnalysisResponse,
    responses={
        400: {"model": PlantAnalysisErrorResponse, "description": "Bad Request"},
        413: {"model": PlantAnalysisErrorResponse, "description": "Payload Too Large"},
        415: {"model": PlantAnalysisErrorResponse, "description": "Unsupported Media Type"},
        500: {"model": PlantAnalysisErrorResponse, "description": "Server Error"},
    },
)
async def analyze_plant_image(
    image_file: UploadFile = File(None, description="Image of the plant to analyze"),
    context_text: str = Form(None, description="Optional text describing symptoms or plant context"),
    crop_type: str = Form(None, description="crop_type of the plant"),
    growth_stage: str = Form(None, description="growth_stage of the plant"),
    air_temperature: str = Form(None, description="air_temperature in Celsius"),
    humidity: str = Form(None, description="humidity level in percentage"),
    session_id: str = Form(None, description="Conversation/session id to preserve memory"),
    user_name: str = Form("mhamed", description="User id/name for audit/multi-user"),
    role: str = Form(None, description="Role of the user"),
    analyzer: PlantHealthAnalyzer = Depends(get_analyzer),
) -> PlantAnalysisResponse: 
    """Analyze a plant image and/or context text to detect potential health issues."""

    if not image_file and not context_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one of image or text description must be provided.",
        )

    session_id = session_id or str(uuid.uuid4())

    saved_path = None
    if image_file:
        _, ext = os.path.splitext(image_file.filename)
        if ext.lower() not in IMAGE_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail=f"Unsupported image type '{ext}'",
            )
        try:
            saved_path = save_image(image_file)
        except RuntimeError as exc:
            detail = str(exc).lower()
            if "too large" in detail:
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail=str(exc),
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(exc),
            )

    try:
        result, found_disease = analyzer.analyze_plant(
            session_id=session_id,
            user_id=user_name,
            upload_image=str(saved_path) if saved_path else None,
            user_text=context_text,
            crop_type=clean_string(crop_type),
            growth_stage=growth_stage,
            air_temperature=safe_float(air_temperature),
            humidity=safe_float(humidity),
            role=role,
        )

        return PlantAnalysisResponse(
            success=True,
            session_id=session_id,
            analysis=result,
            disease_name=found_disease,
        )

    except PlantAnalysisError as exc:
        logger.exception("Plant analysis error: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Plant analysis failed. Please try again.",
        )
    except Exception as exc:
        logger.exception("Unexpected error during analysis: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error",
        )
