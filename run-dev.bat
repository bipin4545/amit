@echo off
echo.
echo ========================================
echo   Starting Next.js Development Server
echo ========================================
echo.
echo Stopping old processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo Clearing cache...
if exist .next (
    rmdir /s /q .next
)

echo Starting server...
echo.
echo Wait for: "Ready in X.Xs"
echo Then open: http://localhost:3000
echo.
echo ========================================
echo.

call npm.cmd run dev

pause

