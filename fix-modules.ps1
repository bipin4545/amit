# Fix MODULE_NOT_FOUND errors by reinstalling all dependencies

Write-Host "Fixing MODULE_NOT_FOUND errors..." -ForegroundColor Yellow

# Stop any running processes
Write-Host "Stopping Node processes..." -ForegroundColor Cyan
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Clear cache
Write-Host "Clearing npm cache..." -ForegroundColor Cyan
npm cache clean --force

# Remove node_modules and package-lock
Write-Host "Removing old installations..." -ForegroundColor Cyan
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue

# Install all dependencies
Write-Host "Installing all dependencies (this may take 5-10 minutes)..." -ForegroundColor Green
C:\Program` Files\nodejs\npm.cmd install

# Verify Next.js installation
Write-Host "Verifying Next.js installation..." -ForegroundColor Cyan
if (Test-Path "node_modules\next\dist\bin\next.js") {
    Write-Host "✅ Next.js installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Next.js installation failed!" -ForegroundColor Red
}

# Verify mongoose installation
if (Test-Path "node_modules\mongoose") {
    Write-Host "✅ Mongoose installed successfully!" -ForegroundColor Green
}

Write-Host "`nInstallation complete! Now run: npm run dev" -ForegroundColor Yellow

