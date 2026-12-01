@echo off
title Black Crest Showroom - local server
cd /d "%~dp0"

echo.
echo   ============================================
echo     BLACK CREST SHOWROOM
echo     Shop    http://localhost:5180
echo     Studio  http://localhost:5180/admin.html
echo   ============================================
echo.
echo   Keep this black window OPEN while you browse.
echo   Closing it shuts the website down.
echo.

rem --- find a working Python ---
set PY=
where python >nul 2>nul && set PY=python
if "%PY%"=="" (where py >nul 2>nul && set PY=py)

if "%PY%"=="" (
  echo   Python was not found on this computer.
  echo.
  echo   You can still open the site without it:
  echo   just double-click index.html
  echo.
  pause
  exit /b 1
)

rem --- open the browser a moment after the server starts ---
start "" /b cmd /c "timeout /t 2 >nul & start "" http://localhost:5180"

%PY% -m http.server 5180

echo.
echo   Server stopped. Port 5180 may already be in use
echo   by another window - close it and try again.
pause
