import os


def _ensure_dir(path: str) -> None:
    """Ensure the directory exists, creating it if necessary."""
    os.makedirs(path, exist_ok=True)