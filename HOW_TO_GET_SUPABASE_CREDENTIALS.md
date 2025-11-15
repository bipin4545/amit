# 🔑 How to Get Supabase Credentials

## Step-by-Step Visual Guide

---

## 1️⃣ Create Supabase Account & Project

### **A. Sign Up (if new user)**
```
1. Visit: https://supabase.com
2. Click "Start your project"
3. Sign up with:
   - GitHub (recommended)
   - Google
   - Email
4. Choose FREE plan
```

### **B. Create New Project**
```
1. After login, click "New Project"
2. Fill in details:
   
   Organization: [Your Organization]
   Name: story-ai-finder
   Database Password: [Create strong password - SAVE THIS!]
   Region: Southeast Asia (Singapore) [or closest to you]
   Pricing Plan: Free
   
3. Click "Create new project"
4. Wait 2-3 minutes for setup
```

---

## 2️⃣ Get Your API Credentials 🔑

### **Method 1: Via Settings (Recommended)**

```
Step 1: Click ⚙️ Settings icon (left sidebar, bottom)
Step 2: Click "API" section
Step 3: You'll see this page:

┌────────────────────────────────────────────────────┐
│                                                    │
│  Configuration                                     │
│  ─────────────                                     │
│                                                    │
│  Project URL                                       │
│  https://xxxxxxxxxxxxx.supabase.co                │
│  [📋 Copy]                                         │
│                                                    │
│  ─────────────────────────────────────────────    │
│                                                    │
│  Project API keys                                  │
│                                                    │
│  anon  public                                      │
│  Use this in your client-side code                │
│  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3M...│
│  [📋 Copy]  [👁️ Reveal]                            │
│                                                    │
│  service_role  secret   ⚠️                         │
│  Full access - use only on server                 │
│  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3M...│
│  [📋 Copy]  [👁️ Reveal]                            │
│                                                    │
└────────────────────────────────────────────────────┘
```

### **What to Copy:**

1. **Project URL** (first box)
   - Example: `https://abcdefgh.supabase.co`
   - Click the Copy button 📋
   - This is your `NEXT_PUBLIC_SUPABASE_URL`

2. **anon public key** (second box, first key)
   - Starts with: `eyJhbGciOiJIUzI1NiIs...`
   - Click Copy button 📋
   - This is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`

⚠️ **DON'T use service_role key** - That's for server only!

---

### **Method 2: Via Home Dashboard**

```
1. Go to Project Home
2. Look for "Project API" or "Connect" section
3. Credentials will be shown there too
```

---

## 3️⃣ Add to Your Project

### **A. Create `.env.local` File**

**Location:**
```
C:\Users\x\OneDrive\Desktop\story-ai-finder-hub-main\
  story-ai-finder-hub-main\.env.local
```

**How to Create:**
```
1. Open your project in VS Code
2. Right-click on root folder
3. New File
4. Name it exactly: .env.local
5. Paste the content below
```

### **B. File Content:**

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxxxxxxxxxxxxxxxxxx

# Replace above with YOUR actual values from Supabase Dashboard
```

**Replace:**
- `https://xxxxxxxxxxxxx.supabase.co` → Your actual Project URL
- `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxxxxxxxxxxxxxxxxxx` → Your actual anon key

---

## 4️⃣ Example (Not Real - Just Format)

```env
# Example format (these are FAKE values):
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODUwMDAwMDAsImV4cCI6MTg0Mjc2NjQwMH0.fake_signature_here
```

---

## 5️⃣ Verify Setup

### **Check if File Exists:**
```powershell
# Run in terminal:
cd C:\Users\x\OneDrive\Desktop\story-ai-finder-hub-main\story-ai-finder-hub-main
dir .env.local
```

Should show the file.

### **Check if Variables Load:**
```powershell
# Restart your dev server:
npm run dev

# Check browser console (F12):
# Should NOT see "placeholder" in Supabase URL
```

---

## 6️⃣ Run SQL Setup

Now that you have credentials:

```
1. Go back to Supabase Dashboard
2. Click "SQL Editor" (left sidebar)
3. Click "New query"
4. Copy ENTIRE content of: supabase_setup.sql
5. Paste in SQL Editor
6. Click "RUN" button
7. Should see "Success. No rows returned"
8. Go to "Table Editor" → You'll see 5 tables created
```

---

## 🎯 Quick Reference Card

### **Where to Find:**
```
Supabase Dashboard
    ↓
⚙️ Settings (left sidebar)
    ↓
API
    ↓
Copy:
1. Project URL
2. anon public key
```

### **Where to Paste:**
```
Your Project
    ↓
.env.local file (root directory)
    ↓
Format:
NEXT_PUBLIC_SUPABASE_URL=<project_url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
```

---

## ✅ Checklist

- [ ] Supabase account created
- [ ] New project created
- [ ] Project is running (green status)
- [ ] Copied Project URL
- [ ] Copied anon public key
- [ ] Created `.env.local` file
- [ ] Pasted credentials correctly
- [ ] No quotes around values
- [ ] No spaces in variable names
- [ ] File saved
- [ ] Dev server restarted
- [ ] SQL setup run successfully
- [ ] 5 tables visible in Table Editor

---

## 🆘 Common Issues

### **Issue 1: Can't find API section**
**Solution:** 
- Look for ⚙️ Settings icon at bottom of left sidebar
- Click it, then find "API" option

### **Issue 2: Keys not showing**
**Solution:**
- Click 👁️ "Reveal" button next to key
- Then click 📋 Copy button

### **Issue 3: .env.local not working**
**Solution:**
- Make sure file name is EXACTLY `.env.local`
- No spaces, no extra extensions
- Must be in ROOT directory (not in /app or /src)
- Restart dev server after creating

### **Issue 4: Still using placeholder**
**Solution:**
- Check if `.env.local` exists: `dir .env.local`
- Check if values are actually replaced (not "your_url_here")
- Restart: Stop server (Ctrl+C) and run `npm run dev` again

---

## 📸 Visual Reference

### **What Project URL Looks Like:**
```
✅ Correct format:
https://abcdefghijk.supabase.co
https://xyzproject.supabase.co
https://mystoryapp.supabase.co

❌ Wrong format:
supabase.co (missing https and project ID)
https://supabase.co (missing project ID)
your_url_here (placeholder not replaced)
```

### **What Anon Key Looks Like:**
```
✅ Correct format:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzd...
(Long string, starts with eyJ, has dots in middle)

❌ Wrong format:
your_key_here (placeholder)
123456 (too short)
abcdef (not JWT format)
```

---

## 🎉 Success Indicators

**You'll know it's working when:**

1. ✅ No console errors about Supabase
2. ✅ Explore page loads stories
3. ✅ Story page opens without "not found"
4. ✅ No "placeholder.supabase.co" in network requests
5. ✅ Database tables visible in Supabase Dashboard

---

## 📞 Need Help?

If still stuck, provide:
1. Screenshot of Supabase Settings → API page (hide keys!)
2. Your `.env.local` format (hide actual values!)
3. Browser console errors (F12)
4. Terminal output

---

**Next Step After Getting Credentials:**
Run the SQL setup → Check `supabase_setup.sql` in SQL Editor!

Happy Coding! 🚀

