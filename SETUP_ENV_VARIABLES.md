# 🔧 Environment Variables Setup - CRITICAL FOR SERVER TO WORK

## ⚠️ IMPORTANT: Server won't work without this!

Your server is failing because `.env.local` file is missing.

## Quick Fix (5 minutes)

### Step 1: Create `.env.local` file

1. **प्रोजेक्ट के root folder में** (जहां `package.json` है)
2. **New file बनाएं** और नाम दें: `.env.local`
3. **यह content copy करें:**

```env
# Supabase Configuration (REQUIRED - server won't start without this)
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-key

# OpenAI API Key (Optional - for AI features)
OPENAI_API_KEY=

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **File को save करें**

### Step 2: Restart Server

PowerShell में:
```powershell
# Stop server
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Start server
npm run dev
```

### Step 3: Wait for Success Message

Terminal में यह दिखना चाहिए:
```
▲ Next.js 16.x.x
- Local:        http://localhost:3000
- Ready in X.Xs
```

### Step 4: Open Browser

`http://localhost:3000`

---

## ✅ Website अब काम करेगी!

Placeholder values के साथ website basic functionality के साथ चलेगी:
- ✅ Homepage load होगा
- ✅ UI components काम करेंगे
- ❌ Login/Signup नहीं होगा (real Supabase credentials चाहिए)
- ❌ AI story generation नहीं होगा (OpenAI key चाहिए)

---

## 🚀 Full Functionality के लिए (Optional)

### Real Supabase Setup (for Login/Signup)

1. **Supabase Account बनाएं:** https://supabase.com
2. **New Project बनाएं**
3. **Settings → API जाएं**
4. **Copy करें:**
   - Project URL
   - anon/public key
5. **`.env.local` में replace करें:**

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

6. **Database setup:** `DATABASE_SETUP_GUIDE.md` follow करें

### OpenAI Setup (for AI Story Generation)

1. **OpenAI Account:** https://platform.openai.com
2. **API Key बनाएं**
3. **`.env.local` में add करें:**

```env
OPENAI_API_KEY=sk-your-actual-openai-key
```

---

## 🔍 Verify Setup

Check if `.env.local` exists:
```powershell
Test-Path .env.local
```

Should return: `True`

Check content:
```powershell
Get-Content .env.local
```

---

## ❌ Common Mistakes

1. **File name wrong:** Must be `.env.local` (with dot at start)
2. **Location wrong:** Must be in root folder (same as package.json)
3. **Forgot to restart:** Always restart server after changing .env
4. **Quotes in values:** Don't use quotes around values
5. **Spaces:** No spaces around `=`

---

## 🆘 Still Not Working?

1. Make sure `.env.local` file exists
2. Check file content is correct
3. Restart server completely
4. Check terminal for errors
5. Try clearing cache: `Remove-Item -Recurse -Force .next`

---

**Ready?** Create `.env.local` file now and restart server!

