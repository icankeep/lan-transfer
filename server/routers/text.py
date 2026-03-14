from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from server.services.text_service import text_store
from server.services.broadcast import manager

router = APIRouter(prefix="/api/text")


class TextIn(BaseModel):
    content: str


@router.post("")
async def add_text(body: TextIn):
    if not body.content.strip():
        raise HTTPException(status_code=400, detail="Content cannot be empty")
    item = await text_store.add(body.content)
    await manager.broadcast("text_added", item)
    return item


@router.get("")
async def list_text():
    return await text_store.list_all()


@router.delete("/{item_id}")
async def delete_text(item_id: str):
    if not await text_store.delete(item_id):
        raise HTTPException(status_code=404, detail="Text snippet not found")
    await manager.broadcast("text_deleted", {"id": item_id})
    return {"ok": True}
