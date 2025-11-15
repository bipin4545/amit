@echo off
title Check Server Errors

echo.
echo ========================================
echo   CHECKING FOR SERVER ERRORS
echo ========================================
echo.

echo [1] Stopping old processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2] Clearing cache...
if exist .next rmdir /s /q .next

echo [3] Starting server in foreground...
echo.
echo ========================================
echo WATCH FOR ERRORS BELOW:
echo ========================================
echo.

call npm.cmd run dev

pause

