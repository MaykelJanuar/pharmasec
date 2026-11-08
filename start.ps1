# PHARMASEC Windows PowerShell Startup Script
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   PHARMASEC - Pharmaceutical Cybersecurity Intelligence Center" -ForegroundColor Green
Write-Host "======================================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Start Backend
Write-Host "Launching FastAPI Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir\backend'; python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

# Start Frontend
Write-Host "Launching Vite React Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir\frontend'; npm run dev"

Write-Host ""
Write-Host "PHARMASEC services running:" -ForegroundColor Green
Write-Host "  - SOC Interface:  http://127.0.0.1:5173" -ForegroundColor White
Write-Host "  - FastAPI Swagger: http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Cyan
