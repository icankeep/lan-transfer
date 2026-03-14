import os
import sys
from pathlib import Path

PORT = int(os.getenv("LAN_TRANSFER_PORT", 8765))

# When frozen by PyInstaller, store uploads next to the .exe
if getattr(sys, "frozen", False):
    UPLOAD_DIR = Path(sys.executable).parent / "uploads"
else:
    UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
MAX_FILE_SIZE = int(os.getenv("LAN_TRANSFER_MAX_SIZE", 500 * 1024 * 1024))  # 500 MB
CHUNK_SIZE = 1024 * 1024  # 1 MB

UPLOAD_DIR.mkdir(exist_ok=True)
