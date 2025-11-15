# Start Next.js Development Server
# This script will start the server using the correct method

Write-Host "Stopping any existing Node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host "Clearing Next.js cache..." -ForegroundColor Yellow
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue

Write-Host "Starting Next.js server..." -ForegroundColor Green

# Try method 1: npx (recommended)
if (Get-Command npx -ErrorAction SilentlyContinue) {
    Write-Host "Using npx to start server..." -ForegroundColor Cyan
    npx next dev
}
# Try method 2: Direct node path
elseif (Test-Path "node_modules\next\dist\bin\next.js") {
    Write-Host "Using direct node path..." -ForegroundColor Cyan
    node node_modules\next\dist\bin\next.js dev
}
# Try method 3: npm run dev
else {
    Write-Host "Using npm run dev..." -ForegroundColor Cyan
    npm run dev
}
