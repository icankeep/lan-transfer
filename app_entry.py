"""
Entry point for PyInstaller build.
Runs the FastAPI server and (on Windows) shows a system tray icon.
"""
import os
import sys
import tempfile
import threading
import webbrowser

# Cross-platform temp directory for logs (Windows / macOS / Linux)
_APP_TEMP = os.path.join(tempfile.gettempdir(), "lan-transfer")
os.makedirs(_APP_TEMP, exist_ok=True)


def run_server():
    try:
        # When frozen with console=False, stdout/stderr are None — redirect to log file
        if getattr(sys, "frozen", False) and sys.stdout is None:
            log_path = os.path.join(_APP_TEMP, "server.log")
            _log = open(log_path, "w", buffering=1, encoding="utf-8")
            sys.stdout = _log
            sys.stderr = _log

        import uvicorn
        from server.config import PORT
        from server.main import app
        uvicorn.run(app, host="0.0.0.0", port=PORT, reload=False, log_config=None)
    except Exception as e:
        import traceback
        log_path = os.path.join(_APP_TEMP, "error.log")
        with open(log_path, "w") as f:
            traceback.print_exc(file=f)
        raise


def main():
    server_thread = threading.Thread(target=run_server, daemon=True)
    server_thread.start()

    # Windows system tray icon (requires pystray + Pillow)
    try:
        import pystray
        from PIL import Image, ImageDraw
        from server.config import PORT
        from server.utils.network import get_lan_ip

        ip = get_lan_ip()
        url = f"http://localhost:{PORT}"

        # Draw a simple icon
        img = Image.new("RGB", (64, 64), color="#6c63ff")
        draw = ImageDraw.Draw(img)
        draw.text((16, 20), "LT", fill="white")

        def on_open(icon, item):
            webbrowser.open(url)

        def on_quit(icon, item):
            icon.stop()
            sys.exit(0)

        menu = pystray.Menu(
            pystray.MenuItem(f"Open ({ip}:{PORT})", on_open, default=True),
            pystray.MenuItem("Quit", on_quit),
        )
        icon = pystray.Icon("LanTransfer", img, f"LAN Transfer — {ip}:{PORT}", menu)
        icon.run()

    except ImportError:
        # No pystray: just keep the main thread alive
        server_thread.join()


if __name__ == "__main__":
    main()
