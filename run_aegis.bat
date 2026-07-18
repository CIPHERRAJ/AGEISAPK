@echo off
title AegisAPK // Security Console
echo ==========================================================
echo   AEGIS APK - NEXT-GEN ANDROID MALWARE DETECTION SYSTEM
echo ==========================================================
echo.
echo [*] Initializing Sandbox Server...

:: Start browser to auto-open dashboard after 2 seconds
start "" cmd /c "timeout /t 2 >nul && start http://127.0.0.1:5000"

:: Start the Flask backend (which serves the frontend statically)
python backend/app.py

if %ERRORLEVEL% neq 0 (
    echo.
    echo [!] Critical Error: Failed to start backend engine.
    echo [*] Ensure python is installed and dependencies from requirements.txt are met.
    pause
)
