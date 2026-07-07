from __future__ import annotations
import os
import uuid
import shutil
from fastapi import UploadFile
from app.core.logger import logger
from app.core.config import settings
from app.constants import AUDIO_EXTENSIONS, IMAGE_EXTENSIONS
from app.utils.verify_dir import _ensure_dir

CHUNK_SIZE_AUDIO = 1024 * 1024  # 1 MB
CHUNK_SIZE_IMAGE = 1024 * 512  # 512 KB


def save_audio(file: UploadFile) -> str:
    """
    Save an uploaded audio file to disk with size and extension validation.
    """
    _ensure_dir(str(settings.INPUT_AUDIO_DIR))

    _, ext = os.path.splitext(file.filename or "")
    ext = ext.lower()
    if ext not in AUDIO_EXTENSIONS:
        raise RuntimeError(f"Unsupported file type '{ext}'")

    filename = f"{uuid.uuid4().hex}{ext}"
    temp_path = os.path.join(str(settings.INPUT_AUDIO_DIR), f".{filename}.tmp")
    final_path = os.path.join(str(settings.INPUT_AUDIO_DIR), filename)

    bytes_written = 0
    try:
        with open(temp_path, "wb") as out:
            while True:
                chunk = file.file.read(CHUNK_SIZE_AUDIO)
                if not chunk:
                    break
                out.write(chunk)
                bytes_written += len(chunk)

                if bytes_written > settings.MAX_AUDIO_FILE_BYTES:
                    raise RuntimeError("File too large")

        shutil.move(temp_path, final_path)
        return final_path

    except Exception as exc:
        logger.exception("Failed to save audio: %s", exc)
        try:
            if os.path.exists(temp_path):
                os.remove(temp_path)
        except Exception:
            pass
        raise




def save_image(file: UploadFile) -> str:
    """Save an uploaded image with validation and atomic move.

    Returns:
        str: The absolute path of the stored file.
    """
    _ensure_dir(str(settings.INPUT_IMAGE_DIR))

    _, ext = os.path.splitext(file.filename or "")
    ext = ext.lower()
    if ext not in IMAGE_EXTENSIONS:
        raise RuntimeError(f"Unsupported image type '{ext}'")

    filename = f"{uuid.uuid4().hex}{ext}"
    temp_path = os.path.join(str(settings.INPUT_IMAGE_DIR), f".{filename}.tmp")
    final_path = os.path.join(str(settings.INPUT_IMAGE_DIR), filename)

    bytes_written = 0
    try:
        with open(temp_path, "wb") as out:
            while True:
                chunk = file.file.read(CHUNK_SIZE_IMAGE)
                if not chunk:
                    break
                out.write(chunk)
                bytes_written += len(chunk)

                if bytes_written > settings.MAX_IMAGE_FILE_BYTES:
                    raise RuntimeError("File too large")

        shutil.move(temp_path, final_path)
        logger.info("Image saved | path=%s | size=%d bytes", final_path, bytes_written)
        return final_path

    except Exception as exc:
        logger.exception("Failed to save image: %s", exc)
        try:
            if os.path.exists(temp_path):
                os.remove(temp_path)
        except Exception:
            pass
        raise
