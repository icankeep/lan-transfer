import os
import sys
import tempfile
from pathlib import Path

PORT = int(os.getenv("LAN_TRANSFER_PORT", 8765))

# Store uploads in system temp directory (cross-platform: Windows / macOS / Linux)
_APP_TEMP = Path(tempfile.gettempdir()) / "lan-transfer"
UPLOAD_DIR = _APP_TEMP / "uploads"
MAX_FILE_SIZE = int(os.getenv("LAN_TRANSFER_MAX_SIZE", 500 * 1024 * 1024))  # 500 MB
CHUNK_SIZE = 1024 * 1024  # 1 MB

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
