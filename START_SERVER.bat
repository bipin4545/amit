@echo off
echo.
echo ========================================
echo   Starting Next.js Development Server
echo ========================================
echo.

cd /d "%~dp0"

echo Current directory: %CD%
echo.

echo Checking Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found in PATH!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo Checking npm...
where npm >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found in PATH!
    echo Please install Node.js (npm comes with it)
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

echo npm version:
npm --version
echo.

echo Stopping old processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo Starting server...
echo.
echo Wait for: "Ready in X.Xs"
echo Then open: http://localhost:3000
echo.
echo ========================================
echo.

npm.cmd run dev

pause

