@echo off
rem Double-click to start Hanyu: runs a tiny local web server and opens the app.
rem (A server is needed for stroke-order data and the microphone; opening index.html directly won't do.)
setlocal
set PORT=5719
set ROOT=%~dp0..
set URL=http://127.0.0.1:%PORT%/Hanyu/index.html
title Hanyu - local server on port %PORT%

rem Already running? Just open the browser.
netstat -ano | findstr /r /c:"127.0.0.1:%PORT% .*LISTENING" >nul
if not errorlevel 1 (
  start "" "%URL%"
  exit /b 0
)

set PY=
where py >nul 2>nul && set PY=py -3
if not defined PY where python >nul 2>nul && set PY=python
if not defined PY (
  echo Python 3 is needed to run the local server.
  echo Install it from https://www.python.org/downloads/ ^(tick "Add to PATH"^), then run this again.
  pause
  exit /b 1
)

echo.
echo   Hanyu is running at %URL%
echo   Keep this window open while you study. Close it to stop.
echo.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 900; Start-Process '%URL%'"
%PY% -m http.server %PORT% --bind 127.0.0.1 --directory "%ROOT%" >nul 2>&1
if errorlevel 1 (
  echo The server could not start on port %PORT%. Another program may be using it.
  pause
)
