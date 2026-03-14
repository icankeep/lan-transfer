from urllib.parse import quote
from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from fastapi.responses import FileResponse

from server.services import file_service
from server.services.broadcast import manager
from server.utils.mime import is_image, is_pdf

router = APIRouter(prefix="/api/files")


def content_disposition(disposition: str, filename: str) -> str:
    """Return a Content-Disposition header value safe for non-ASCII filenames (RFC 5987)."""
    try:
        filename.encode("latin-1")
        return f'{disposition}; filename="{filename}"'
    except UnicodeEncodeError:
        encoded = quote(filename, safe="")
        return f"{disposition}; filename*=UTF-8''{encoded}"


@router.post("/upload")
async def upload_files(files: list[UploadFile] = File(...)):
    results = []
    for upload in files:
        meta = await file_service.save_file(upload)
        await manager.broadcast("file_added", meta)
        results.append(meta)
    return results


@router.get("")
async def list_files(sort: str = Query("newest", pattern="^(newest|oldest|name|size)$")):
    return file_service.list_files(sort)


@router.get("/{file_id}/download")
async def download_file(file_id: str):
    result = file_service.get_file_path(file_id)
    if result is None:
        raise HTTPException(status_code=404, detail="File not found")
    path, meta = result
    return FileResponse(
        path=path,
        filename=meta["filename"],
        media_type=meta["mime"],
        headers={"Content-Disposition": content_disposition("attachment", meta["filename"])},
    )


@router.get("/{file_id}/preview")
async def preview_file(file_id: str):
    result = file_service.get_file_path(file_id)
    if result is None:
        raise HTTPException(status_code=404, detail="File not found")
    path, meta = result
    mime = meta["mime"]
    if not (is_image(mime) or is_pdf(mime)):
        raise HTTPException(status_code=400, detail="File not previewable")
    return FileResponse(
        path=path,
        media_type=mime,
        headers={"Content-Disposition": content_disposition("inline", meta["filename"])},
    )


@router.delete("/{file_id}")
async def delete_file(file_id: str):
    if not file_service.delete_file(file_id):
        raise HTTPException(status_code=404, detail="File not found")
    await manager.broadcast("file_deleted", {"id": file_id})
    return {"ok": True}
