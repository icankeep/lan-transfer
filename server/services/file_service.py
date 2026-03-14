import json
import shutil
import uuid
import time
from pathlib import Path
from typing import Any

import aiofiles
from fastapi import UploadFile

from server.config import UPLOAD_DIR, CHUNK_SIZE
from server.utils.mime import get_mime, is_image, is_pdf, file_icon


def _file_dir(file_id: str) -> Path:
    return UPLOAD_DIR / file_id


def _meta_path(file_id: str) -> Path:
    return _file_dir(file_id) / ".meta"


def _read_meta(file_id: str) -> dict[str, Any] | None:
    meta = _meta_path(file_id)
    if not meta.exists():
        return None
    return json.loads(meta.read_text())


def list_files(sort: str = "newest") -> list[dict[str, Any]]:
    files = []
    for d in UPLOAD_DIR.iterdir():
        if not d.is_dir():
            continue
        meta_file = d / ".meta"
        if not meta_file.exists():
            continue
        try:
            meta = json.loads(meta_file.read_text())
            files.append(meta)
        except Exception:
            continue

    if sort == "oldest":
        files.sort(key=lambda f: f["uploaded_at"])
    elif sort == "name":
        files.sort(key=lambda f: f["filename"].lower())
    elif sort == "size":
        files.sort(key=lambda f: f["size"], reverse=True)
    else:  # newest
        files.sort(key=lambda f: f["uploaded_at"], reverse=True)

    return files


async def save_file(upload: UploadFile) -> dict[str, Any]:
    file_id = str(uuid.uuid4())
    dest_dir = _file_dir(file_id)
    dest_dir.mkdir(parents=True)

    filename = upload.filename or "unknown"
    dest_path = dest_dir / filename

    size = 0
    async with aiofiles.open(dest_path, "wb") as f:
        while chunk := await upload.read(CHUNK_SIZE):
            await f.write(chunk)
            size += len(chunk)

    mime = get_mime(filename)
    meta = {
        "id": file_id,
        "filename": filename,
        "size": size,
        "mime": mime,
        "icon": file_icon(mime),
        "previewable": is_image(mime) or is_pdf(mime),
        "is_image": is_image(mime),
        "uploaded_at": time.time(),
    }
    _meta_path(file_id).write_text(json.dumps(meta))
    return meta


def get_file_path(file_id: str) -> tuple[Path, dict[str, Any]] | None:
    meta = _read_meta(file_id)
    if meta is None:
        return None
    path = _file_dir(file_id) / meta["filename"]
    if not path.exists():
        return None
    return path, meta


def delete_file(file_id: str) -> bool:
    d = _file_dir(file_id)
    if not d.exists():
        return False
    shutil.rmtree(d)
    return True
