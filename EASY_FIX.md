# 🎯 EASIEST FIX - One Command Solution!

## बस यह एक command run करें:

PowerShell में:

```powershell
.\setup-env.ps1
```

**यह script automatically करेगी:**
- ✅ `.env.local` file create करेगी
- ✅ सही content add करेगी
- ✅ पुराने Node processes को stop करेगी
- ✅ Development server start करेगी

---

## Wait करें यह message के लिए:

```
✅ Setup complete! Starting server...

▲ Next.js 16.x.x
- Local:        http://localhost:3000
- Ready in X.Xs
```

---

## फिर browser में खोलें:

`http://localhost:3000`

---

## 🎉 Done! Website चल रही होगी!

---

## Alternative: Manual Steps

अगर script काम न करे तो manually करें:

### Step 1: Create File
Project root में `.env.local` file बनाएं

### Step 2: Add Content
```env
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-key
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 3: Start Server
```powershell
npm run dev
```

---

## 🔍 Check करें:

```powershell
# File बनी या नहीं
Test-Path .env.local

# Server चल रहा है या नहीं
netstat -ano | findstr :3000
```

---

**सबसे आसान:** बस `.\setup-env.ps1` run करें! 🚀

