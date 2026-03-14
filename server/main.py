import sys
import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path

from server.config import PORT
from server.routers import files, text, ws
from server.utils.network import get_lan_ip, generate_qr_base64

app = FastAPI(title="LAN Transfer")

app.include_router(files.router)
app.include_router(text.router)
app.include_router(ws.router)

# Support both normal run and PyInstaller frozen bundle
if getattr(sys, "frozen", False):
    BASE_DIR = Path(sys._MEIPASS)
else:
    BASE_DIR = Path(__file__).parent.parent

STATIC_DIR = BASE_DIR / "static"
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/api/info")
async def server_info():
    ip = get_lan_ip()
    url = f"http://{ip}:{PORT}"
    return {"ip": ip, "port": PORT, "url": url, "qr": generate_qr_base64(url)}


@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    return FileResponse(STATIC_DIR / "index.html")


if __name__ == "__main__":
    ip = get_lan_ip()
    print(f"\n  LAN Transfer running at:")
    print(f"  Local:   http://localhost:{PORT}")
    print(f"  Network: http://{ip}:{PORT}")
    print(f"\n  Scan QR code at http://{ip}:{PORT} to connect from mobile\n")
    uvicorn.run("server.main:app", host="0.0.0.0", port=PORT, reload=False)
