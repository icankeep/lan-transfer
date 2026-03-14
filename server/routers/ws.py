from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from server.services.broadcast import manager

router = APIRouter()


@router.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await manager.connect(ws)
    try:
        while True:
            await ws.receive_text()  # keep connection alive, ignore client messages
    except WebSocketDisconnect:
        pass
    finally:
        await manager.disconnect(ws)
