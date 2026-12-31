@echo off
rem Starts the Lexis local server (hidden) and opens Lexis in your browser.
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0lexis-server.ps1"
