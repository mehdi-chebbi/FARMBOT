from __future__ import annotations
import os
from pydantic_settings import BaseSettings
from pydantic import Field, DirectoryPath


class Settings(BaseSettings):
    """Application runtime configuration.

    Values are read from environment variables and optional .env files.
    """
    environment: str = "dev" 
    # Groq
    GROQ_API_KEY: str = Field(..., description="Groq API key")
    GROQ_AUDIO_MODEL_NAME: str = Field(..., description="Whisper model name")
    GROQ_VLM_MODEL_NAME: str = Field(..., description="Default VLM model")
    GROQ_TEXT_MODEL_NAME: str = Field(..., description="Text model used for summaries")

    # Mongo
    MONGO_URL: str = Field(
        default="mongodb://localhost:27017",
        description="MongoDB connection URL",
    )
    MONGO_DB_NAME: str = Field(
        default="app",
        description="MongoDB database name",
    )

    # Audio files
    INPUT_AUDIO_DIR: DirectoryPath | str = Field(
        default=os.path.join("app", "static", "input", "vocals", "users"),
        description="Directory where uploaded audio is stored",
    )
    MAX_AUDIO_FILE_BYTES: int = Field(
        50 * 1024 * 1024,
        description="50 MB upload limit",
    )

    # Image files
    INPUT_IMAGE_DIR: DirectoryPath | str = Field(
        default=os.path.join("app", "static", "input", "images", "users"),
        description="Directory where uploaded images are stored",
    )
    MAX_IMAGE_FILE_BYTES: int = Field(
        15 * 1024 * 1024,
        description="15 MB image upload limit",
    )

    class Config:
        env_file = f".env.{os.getenv('ENVIRONMENT', 'dev')}"
        env_file_encoding = "utf-8"


settings = Settings()
