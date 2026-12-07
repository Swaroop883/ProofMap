@echo off
setlocal
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

echo ================================================================
echo   ProofMap - local development launcher
echo ================================================================

if not exist "%BACKEND%\.venv\Scripts\python.exe" (
    echo Creating backend virtual environment...
    py -3 -m venv "%BACKEND%\.venv"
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

if not exist "%FRONTEND%\package-lock.json" (
    echo Missing frontend\package-lock.json. Cannot run npm ci.
    goto :error
)

start "ProofMap API" cmd /k "cd /d ""%BACKEND%"" && call .venv\Scripts\activate.bat && python -m uvicorn main:app --reload --port 8000"
start "ProofMap UI" cmd /k "cd /d ""%FRONTEND%"" && npm ci && npm run dev"

echo.
echo Backend: http://localhost:8000/api/health
echo Frontend: http://localhost:5173
echo Close the two opened terminal windows to stop both servers.
pause
exit /b 0

:error
echo.
echo ProofMap could not be started. Review the error above.
pause
exit /b 1
