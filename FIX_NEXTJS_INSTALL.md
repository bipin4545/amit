# 🔧 Fix "next is not recognized" Error

## ❌ Current Error
```
'next' is not recognized as an internal or external command,
operable program or batch file.
```

## ✅ Solution: Complete Package Reinstall

### Step 1: Open PowerShell as Administrator
1. Right-click on PowerShell
2. Select "Run as Administrator"
3. Navigate to project:
```powershell
cd "C:\Users\x\OneDrive\Desktop\story-ai-finder-hub-main\story-ai-finder-hub-main"
```

### Step 2: Delete node_modules and package-lock.json
```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
```

### Step 3: Clear npm Cache
```powershell
npm cache clean --force
```

### Step 4: Install All Packages
```powershell
npm install
```

**Wait for this to complete** (may take 2-5 minutes)

### Step 5: Verify Next.js Installation
```powershell
Test-Path node_modules\.bin\next.cmd
```

Should return: `True`

### Step 6: Verify Next.js Version
```powershell
node_modules\.bin\next.cmd --version
```

Should show: `16.2.0` or similar

### Step 7: Start Dev Server
```powershell
npm run dev
```

---

## 🔄 Alternative: Install Next.js Directly

If Step 4 doesn't work, install Next.js explicitly:

```powershell
npm install next@16.2.0 react@19.0.0 react-dom@19.0.0 --save
```

Then install remaining packages:
```powershell
npm install
```

---

## 🐛 Troubleshooting

### Issue: npm install hangs or shows no output
**Solution:**
- Wait 2-5 minutes (large installation)
- Check internet connection
- Try: `npm install --verbose` to see progress

### Issue: Permission denied errors
**Solution:**
- Run PowerShell as Administrator
- Check if antivirus is blocking npm
- Temporarily disable antivirus and try again

### Issue: Still getting "next is not recognized"
**Solution:**
1. Verify `node_modules/next` folder exists
2. Check `node_modules/.bin` folder exists
3. Try: `.\node_modules\.bin\next.cmd dev` directly
4. Or use: `npx next dev`

### Issue: Node.js not found
**Solution:**
- Install Node.js from [nodejs.org](https://nodejs.org/)
- Verify: `node --version` (should show v18+ or v20+)
- Verify: `npm --version` (should show v9+)

---

## ✅ Success Indicators

After successful installation:
- ✅ `node_modules` folder exists (large folder, ~500MB+)
- ✅ `node_modules/.bin/next.cmd` file exists
- ✅ `npm run dev` starts without errors
- ✅ Server runs on `http://localhost:3000`

---

## 🚀 Quick Fix (All Commands)

Copy and paste this entire block:

```powershell
cd "C:\Users\x\OneDrive\Desktop\story-ai-finder-hub-main\story-ai-finder-hub-main"
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm cache clean --force
npm install
npm run dev
```

---

## 📋 Verify Installation Checklist

- [ ] Node.js installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] `node_modules` folder exists
- [ ] `node_modules/.bin/next.cmd` exists
- [ ] `npm run dev` works
- [ ] Server starts on port 3000

---

## 💡 Why This Happens

1. **Incomplete Installation**: Packages didn't install fully
2. **Corrupted node_modules**: Installation was interrupted
3. **Missing .bin folder**: npm scripts not properly linked
4. **Path Issues**: npm bin folder not in PATH

---

## 🔍 Manual Verification

Check if Next.js is installed:
```powershell
Get-ChildItem node_modules\next -ErrorAction SilentlyContinue
```

Check if .bin folder exists:
```powershell
Test-Path node_modules\.bin
```

List all .bin files:
```powershell
Get-ChildItem node_modules\.bin\*.cmd | Select-Object Name
```

---

**Need More Help?**
- Check Node.js version: `node --version` (should be 18+ or 20+)
- Check npm version: `npm --version` (should be 9+)
- Verify package.json has `"next": "^16.2.0"`
- Try: `npm install --force`

