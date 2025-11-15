@echo off
cls
color 0A
title Server Startup - Watch for Errors

echo.
echo ================================================
echo    STARTING SERVER - WATCH FOR ERRORS
echo ================================================
echo.

taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

if exist .next (
    echo Clearing cache...
    rmdir /s /q .next 2>nul
)

echo.
echo Starting npm run dev...
echo.
echo ================================================
echo.

call npm.cmd run dev

echo.
echo ================================================
echo Server stopped!
echo.
pause

