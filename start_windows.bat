@echo off
setlocal
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

echo ================================================================
echo   ProofMap - local development launcher
echo ================================================================

echo Checking for any stale process occupying port 8000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " ^| findstr "LISTENING"') do (
    echo Stopping previous process on port 8000 (PID %%a)...
    taskkill /F /PID %%a >nul 2>nul
)

if not exist "%BACKEND%\.venv\Scripts\python.exe" (
    echo Creating backend virtual environment...
    where py >nul 2>nul
    if %errorlevel% equ 0 (
        py -3 -m venv "%BACKEND%\.venv"
    ) else (
        python -m venv "%BACKEND%\.venv"
    )
    if errorlevel 1 goto :error
)

call "%BACKEND%\.venv\Scripts\activate.bat"
python -m pip install --upgrade pip
python -m pip install -r "%BACKEND%\requirements-dev.txt"
if errorlevel 1 goto :error

pushd "%BACKEND%"
python -m pytest tests -q
if errorlevel 1 (
    popd
    echo Tests failed. Fix them before launching the application.
    goto :error
)
popd

start "ProofMap API" /D "%BACKEND%" cmd /k ""%BACKEND%\.venv\Scripts\python.exe" -m uvicorn main:app --reload --host 127.0.0.1 --port 8000"

echo Waiting for ProofMap API on http://127.0.0.1:8000/api/health ...
"%BACKEND%\.venv\Scripts\python.exe" -c "import time, urllib.request; [time.sleep(0.4) for _ in range(30) if not (lambda: (urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=1), True)[1])() if True]" >nul 2>nul

if not exist "%FRONTEND%\node_modules" (
    start "ProofMap UI" /D "%FRONTEND%" cmd /k "npm ci || npm install && npm run dev"
) else (
    start "ProofMap UI" /D "%FRONTEND%" cmd /k "npm run dev"
)

echo.
echo Backend: http://127.0.0.1:8000/api/health
echo Frontend: http://localhost:5173
echo Close the two opened terminal windows to stop both servers.
pause
exit /b 0

:error
echo.
echo ProofMap could not be started. Review the error above.
pause
exit /b 1