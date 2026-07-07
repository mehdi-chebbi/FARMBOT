from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.api import transcription
from app.api import chatbot
from fastapi.staticfiles import StaticFiles
from starlette.responses import FileResponse
from pathlib import Path


app = FastAPI(title="OSS Chatbot")
# app.add_middleware(JWTMiddleware)

# Allow all origins (for development only!)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Resolve absolute paths based on this file ---
BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
TEMPLATES_DIR = BASE_DIR / "templates"

# Mount /static (images, custom js/css)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


# Include your API under /api
app.include_router(transcription.router, prefix="/api", tags=["audio_transcriber"])
app.include_router(chatbot.router, prefix="/api", tags=["chatbot_analyzer"])

# Home page -> serve the static index.html
@app.get("/", include_in_schema=False)
async def home():
    index_file = STATIC_DIR / "index.html"
    if not index_file.exists():
        raise HTTPException(status_code=500, detail=f"index.html not found at: {index_file}")
    return FileResponse(index_file, media_type="text/html")
