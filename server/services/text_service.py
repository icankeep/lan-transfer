import asyncio
import time
import uuid
from typing import Any


class TextStore:
    def __init__(self):
        self._items: dict[str, dict[str, Any]] = {}
        self._lock = asyncio.Lock()

    async def add(self, content: str) -> dict[str, Any]:
        async with self._lock:
            item_id = str(uuid.uuid4())
            item = {"id": item_id, "content": content, "created_at": time.time()}
            self._items[item_id] = item
            return dict(item)

    async def list_all(self) -> list[dict[str, Any]]:
        async with self._lock:
            return sorted(self._items.values(), key=lambda x: x["created_at"], reverse=True)

    async def delete(self, item_id: str) -> bool:
        async with self._lock:
            if item_id not in self._items:
                return False
            del self._items[item_id]
            return True


text_store = TextStore()
