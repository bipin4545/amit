# Automatic Environment Setup Script
# Run: .\setup-env.ps1

Write-Host "🔧 Setting up environment variables..." -ForegroundColor Cyan

# Create .env.local file
$envContent = @"
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-key
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
"@

# Write to .env.local
$envContent | Out-File -FilePath ".env.local" -Encoding UTF8 -Force

Write-Host "✅ Created .env.local file" -ForegroundColor Green

# Verify file was created
if (Test-Path ".env.local") {
    Write-Host "✅ Verified: .env.local exists" -ForegroundColor Green
    Write-Host ""
    Write-Host "📝 Content:" -ForegroundColor Yellow
    Get-Content ".env.local"
    Write-Host ""
} else {
    Write-Host "❌ Error: Failed to create .env.local" -ForegroundColor Red
    exit 1
}

# Stop any running Node processes
Write-Host "🛑 Stopping any running Node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Start the development server
Write-Host "🚀 Starting development server..." -ForegroundColor Green
Write-Host "⏳ Please wait 10-15 seconds for server to start..." -ForegroundColor Cyan
Write-Host "🌐 Server will be at: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Setup complete! Starting server..." -ForegroundColor Green
Write-Host ""

npm run dev

