@echo off
title PHARMASEC - Pharmaceutical Cybersecurity Intelligence Center
echo ======================================================================
echo    PHARMASEC - Pharmaceutical Cybersecurity Intelligence Center
echo ======================================================================
echo Starting Backend (FastAPI on http://127.0.0.1:8000)...
start "PHARMASEC Backend" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

echo Starting Frontend (Vite on http://127.0.0.1:5173)...
start "PHARMASEC Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Application launched!
echo SOC Dashboard URL: http://127.0.0.1:5173
echo REST API Docs:     http://127.0.0.1:8000/docs
echo ======================================================================
