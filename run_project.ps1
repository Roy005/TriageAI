Write-Host "🏥 Starting TriageAI System..." -ForegroundColor Cyan

# Check for # in path
if ($PWD.Path -like "*#*") {
    Write-Host "⚠️  WARNING: Project path contains '#' character." -ForegroundColor Yellow
    Write-Host "   This will cause the frontend to fail loading in the browser." -ForegroundColor Red
    Write-Host "   Please move the 'triageAI' folder to a path without special characters." -ForegroundColor Yellow
    Write-Host "   Example: D:\Projects\triageAI" -ForegroundColor Green
    Write-Host "   Resuming anyway..." -ForegroundColor DarkGray
    Start-Sleep -Seconds 3
}

# Start Backend
Write-Host "🚀 Starting Backend Server..." -ForegroundColor Green
Start-Process -FilePath "python" -ArgumentList "main.py" -WorkingDirectory "backend" -NoNewWindow
Write-Host "   Backend running at http://localhost:8000" -ForegroundColor Gray
Write-Host "   API Docs at http://localhost:8000/docs" -ForegroundColor Gray

# Start Frontend
Write-Host "🚀 Starting Frontend Server..." -ForegroundColor Green
Set-Location frontend
npm run dev

# Note: The script will stay open showing frontend logs
