# 🔧 React-Quill Installation Guide

## ❌ Current Error
```
Module not found: Can't resolve 'react-quill'
```

## ✅ Solution: Manual Installation

### Step 1: Open Terminal/PowerShell
Navigate to your project directory:
```powershell
cd "C:\Users\x\OneDrive\Desktop\story-ai-finder-hub-main\story-ai-finder-hub-main"
```

### Step 2: Install Packages
Run these commands **one by one**:

```powershell
npm install react-quill@2.0.0
```

```powershell
npm install quill@1.3.7
```

Or install both together:
```powershell
npm install react-quill@2.0.0 quill@1.3.7
```

### Step 3: Verify Installation
Check if packages are installed:
```powershell
npm list react-quill quill
```

You should see:
```
react-quill@2.0.0
quill@1.3.7
```

### Step 4: Clear Next.js Cache
```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
```

### Step 5: Restart Dev Server
```powershell
npm run dev
```

---

## 🔄 Alternative: Full Reinstall

If Step 2 doesn't work, try a full reinstall:

### Step 1: Delete node_modules and package-lock.json
```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
```

### Step 2: Fresh Install
```powershell
npm install
```

### Step 3: Clear Cache and Restart
```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run dev
```

---

## 🐛 Troubleshooting

### Issue: npm install shows no output
**Solution:** This is normal in some PowerShell configurations. Check if `node_modules/react-quill` folder exists after running the command.

### Issue: Permission denied
**Solution:** Run PowerShell as Administrator:
1. Right-click PowerShell
2. Select "Run as Administrator"
3. Navigate to project folder
4. Run npm install commands

### Issue: Still getting module not found
**Solution:** 
1. Verify `package.json` has:
   ```json
   "react-quill": "^2.0.0",
   "quill": "^1.3.7"
   ```
2. Delete `.next` folder
3. Restart your IDE/Editor
4. Run `npm run dev` again

---

## ✅ Success Indicators

After successful installation:
- ✅ `node_modules/react-quill` folder exists
- ✅ `node_modules/quill` folder exists
- ✅ `npm run dev` starts without errors
- ✅ Rich text editor loads in admin panel

---

## 📝 Quick Checklist

- [ ] Packages installed (`react-quill` and `quill`)
- [ ] `.next` cache cleared
- [ ] Dev server restarted
- [ ] No build errors
- [ ] Editor working in `/admin/blog`

---

**Need More Help?**
- Check npm version: `npm --version`
- Check node version: `node --version`
- Try: `npm cache clean --force`
- Then: `npm install react-quill quill`

