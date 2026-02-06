# VTC Challenge Setup Script
# This script helps you get the project running

Write-Host "=== VTC Challenge Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "Checking Docker status..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "✓ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker Desktop is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and wait until it's fully loaded, then run this script again." -ForegroundColor Yellow
    exit 1
}

# Start Docker containers
Write-Host ""
Write-Host "Starting Docker containers..." -ForegroundColor Yellow
docker-compose up -d --build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Docker containers started successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to start Docker containers" -ForegroundColor Red
    Write-Host "Check the error messages above for details." -ForegroundColor Yellow
    exit 1
}

# Wait a bit for containers to be ready
Write-Host ""
Write-Host "Waiting for containers to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Check container status
Write-Host ""
Write-Host "Container status:" -ForegroundColor Yellow
docker-compose ps

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run 'yarn watch' in a separate terminal to start webpack" -ForegroundColor White
Write-Host "2. Open http://localhost:81/ in your browser" -ForegroundColor White
Write-Host ""
Write-Host "If you see 'Hello World!!!' on the page, everything is working!" -ForegroundColor Green


