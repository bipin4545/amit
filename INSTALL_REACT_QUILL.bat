@echo off
echo Installing react-quill@1.3.7 and quill@1.3.7...
echo.

npm install react-quill@1.3.7 quill@1.3.7

echo.
echo Clearing Next.js cache...
if exist .next rmdir /s /q .next

echo.
echo Installation complete!
echo Please restart your dev server: npm run dev
pause

