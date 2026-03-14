' Start LAN Transfer silently from WSL (no console window)
Set oShell = CreateObject("WScript.Shell")
oShell.Run "wsl.exe -d Ubuntu -- bash -lc ""cd /home/passer/lan-transfer && python -m server.main > /tmp/lan-transfer.log 2>&1""", 0, False
