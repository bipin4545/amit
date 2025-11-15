@echo off
title Next.js Dev Server - Check for Errors

echo.
echo ================================================
echo   STARTING DEV SERVER - WATCH FOR ERRORS
echo ================================================
echo.

echo [1/4] Stopping old Node processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo Done.
echo.

echo [2/4] Clearing cache...
if exist .next (
    rmdir /s /q .next
    echo Cleared .next folder
) else (
    echo No cache to clear
)
echo.

echo [3/4] Checking .env.local...
if exist .env.local (
    echo ✓ .env.local exists
) else (
    echo ✗ .env.local NOT FOUND - Creating it...
    (
        echo NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
        echo NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-key
        echo OPENAI_API_KEY=
        echo NEXT_PUBLIC_APP_URL=http://localhost:3000
    ) > .env.local
    echo ✓ Created .env.local
)
echo.

echo [4/4] Starting server...
echo.
echo ================================================
echo  WATCH THE OUTPUT BELOW FOR ANY ERRORS
echo ================================================
echo.
echo Looking for this message:
echo   ▲ Next.js 16.x.x
echo   - Local:        http://localhost:3000
echo   - Ready in X.Xs
echo.
echo If you see errors, COPY THEM and share
echo.
echo ================================================
echo.

call npm.cmd run dev

echo.
echo Server stopped or crashed!
echo.
pause

