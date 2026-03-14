@echo off
echo [1/3] Installing build dependencies...
pip install pyinstaller pystray pillow

echo [2/3] Building LanTransfer.exe ...
pyinstaller lan_transfer.spec --clean --noconfirm

echo [3/3] Done!
echo.
echo Output: dist\LanTransfer.exe
echo.
echo To add to Windows startup:
echo   Copy dist\LanTransfer.exe to:
echo   %%APPDATA%%\Microsoft\Windows\Start Menu\Programs\Startup\
echo.
pause
