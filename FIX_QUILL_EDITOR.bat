@echo off
echo ========================================
echo Fixing Quill Editor - Clearing Cache
echo ========================================
echo.

echo Step 1: Stopping any running dev server...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Step 2: Deleting .next folder...
if exist .next (
    rmdir /s /q .next
    echo .next folder deleted successfully!
) else (
    echo .next folder not found (already clean)
)

echo.
echo Step 3: Verifying packages are installed...
call npm list react-quill quill >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing react-quill and quill...
    call npm install react-quill@1.3.7 quill@1.3.7
) else (
    echo Packages are already installed!
)

echo.
echo Step 4: Starting dev server...
echo.
echo ========================================
echo Server starting... Press Ctrl+C to stop
echo ========================================
echo.

call npm run dev

