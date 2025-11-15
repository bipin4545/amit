# 🚀 Quick Start Guide - Fix "localhost refused to connect"

## Problem
Website not showing at `http://localhost:3000` - "This site can't be reached - localhost refused to connect"

## Solution

### Method 1: Using PowerShell Script (Recommended)

1. **Open PowerShell** in the project directory
2. **Run the startup script:**
   ```powershell
   .\start-server.ps1
   ```
3. **Wait for this message:**
   ```
   ▲ Next.js 16.x.x
   - Local:        http://localhost:3000
   - Ready in X.Xs
   ```
4. **Open browser** and go to: `http://localhost:3000`

### Method 2: Manual Start

1. **Stop any running processes:**
   ```powershell
   Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
   ```

2. **Start the server:**
   ```powershell
   npm run dev
   ```

3. **Wait for server to start** (you'll see "Ready" message)

4. **Open browser:** `http://localhost:3000`

## Troubleshooting

### If server still doesn't start:

#### 1. Check if port 3000 is in use:
```powershell
netstat -ano | findstr :3000
```

If you see a LISTENING process, kill it:
```powershell
taskkill /F /PID <process_id>
```

#### 2. Clear Next.js cache:
```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run dev
```

#### 3. Reinstall dependencies:
```powershell
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

#### 4. Check for errors in terminal:
- Look for compilation errors
- Check if all dependencies are installed
- Verify Node.js version (should be 18+)

#### 5. Try different port:
```powershell
npm run dev -- -p 3001
```
Then open: `http://localhost:3001`

## Common Issues

### Issue: "Cannot find module"
**Solution:** Run `npm install`

### Issue: "Port already in use"
**Solution:** Kill the process using port 3000 or use different port

### Issue: "Syntax Error"
**Solution:** Check terminal for specific error and fix it

### Issue: Server starts but browser shows error
**Solution:** 
- Clear browser cache
- Try incognito/private mode
- Check browser console for errors

## Environment Variables

Make sure you have `.env.local` file (optional for basic functionality):
```env
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
OPENAI_API_KEY=your-key (optional)
```

## Still Not Working?

1. Check Node.js version: `node --version` (should be 18+)
2. Check npm version: `npm --version`
3. Check if firewall is blocking port 3000
4. Try running as administrator
5. Check Windows Defender/Antivirus isn't blocking

## Success Indicators

✅ Server running when you see:
- "Ready" message in terminal
- No error messages
- Port 3000 showing as LISTENING in netstat

✅ Website working when:
- Browser loads the page
- No console errors
- All components render correctly

---

**Need Help?** Check the terminal output for specific error messages!

