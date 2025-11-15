# 🔧 Supabase Package Installation Guide

## ❌ Current Error
```
Module not found: Can't resolve '@supabase/supabase-js'
./proxy.ts (1:1)
```

## ✅ Solution: Install Missing Packages

### Step 1: Open Terminal/PowerShell
Navigate to your project directory:
```powershell
cd "C:\Users\x\OneDrive\Desktop\story-ai-finder-hub-main\story-ai-finder-hub-main"
```

### Step 2: Install All Missing Packages
Run this command to install all packages from `package.json`:

```powershell
npm install
```

### Step 3: Install Supabase Package Specifically
If Step 2 doesn't work, install Supabase package directly:

```powershell
npm install @supabase/supabase-js@^2.39.0
```

### Step 4: Install React-Quill (if still missing)
```powershell
npm install react-quill@2.0.0 quill@1.3.7
```

### Step 5: Verify Installation
Check if packages are installed:
```powershell
npm list @supabase/supabase-js react-quill quill
```

You should see:
```
@supabase/supabase-js@2.39.0
react-quill@2.0.0
quill@1.3.7
```

### Step 6: Clear Next.js Cache
```powershell
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
```

### Step 7: Restart Dev Server
```powershell
npm run dev
```

---

## 🔄 Alternative: Full Reinstall

If packages still don't install:

### Step 1: Delete node_modules and package-lock.json
```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
```

### Step 2: Clear npm cache
```powershell
npm cache clean --force
```

### Step 3: Fresh Install
```powershell
npm install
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

## 📋 Required Packages Checklist

Make sure these are in your `package.json`:

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "react-quill": "^2.0.0",
    "quill": "^1.3.7"
  }
}
```

---

## 🐛 Troubleshooting

### Issue: npm install shows no output
**Solution:** 
- Wait for the command to complete (it may take 1-2 minutes)
- Check if `node_modules` folder exists after running
- Verify installation with `npm list`

### Issue: Permission denied
**Solution:** Run PowerShell as Administrator:
1. Right-click PowerShell
2. Select "Run as Administrator"
3. Navigate to project folder
4. Run npm install commands

### Issue: Still getting module not found
**Solution:** 
1. Verify `package.json` has all required packages
2. Delete `.next` folder completely
3. Restart your IDE/Editor
4. Run `npm run dev` again

### Issue: Network/Proxy errors
**Solution:**
```powershell
npm config set registry https://registry.npmjs.org/
npm install
```

---

## ✅ Success Indicators

After successful installation:
- ✅ `node_modules/@supabase/supabase-js` folder exists
- ✅ `node_modules/react-quill` folder exists
- ✅ `node_modules/quill` folder exists
- ✅ `npm run dev` starts without errors
- ✅ No build errors

---

## 🚀 Quick Fix Command (All-in-One)

Run this single command to install everything:

```powershell
npm install @supabase/supabase-js@^2.39.0 react-quill@2.0.0 quill@1.3.7 && Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue && npm run dev
```

---

## 📝 Files Using These Packages

- `proxy.ts` - Uses `@supabase/supabase-js`
- `app/lib/supabase.ts` - Uses `@supabase/supabase-js`
- `app/components/RichTextEditor.tsx` - Uses `react-quill` and `quill`
- `app/admin/blog/page.tsx` - Uses `RichTextEditor`

All these files need the packages to be installed.

---

**Need More Help?**
- Check npm version: `npm --version`
- Check node version: `node --version`
- Verify package.json is correct
- Check for typos in package names

