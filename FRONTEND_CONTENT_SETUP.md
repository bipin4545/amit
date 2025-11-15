# 🚀 Frontend Content Management Setup

## Quick Fix for "Failed to Update Content" Error

अगर आपको "failed to update content" error आ रहा है, तो यह guide follow करें:

---

## ✅ Step 1: Supabase में Table Create करें

### Option A: SQL File से (Recommended)

1. **Supabase Dashboard** खोलें
   - [supabase.com/dashboard](https://supabase.com/dashboard)
   - अपना project select करें

2. **SQL Editor** खोलें
   - Left sidebar में "SQL Editor" click करें
   - "New Query" button click करें

3. **SQL File Copy करें**
   - Project में `supabase_frontend_content_table.sql` file खोलें
   - सारा content copy करें (Ctrl+A, Ctrl+C)

4. **SQL Run करें**
   - Supabase SQL Editor में paste करें
   - "Run" button click करें (या Ctrl+Enter)
   - Success message wait करें

### Option B: Manual SQL (अगर file नहीं मिली)

Supabase SQL Editor में यह SQL run करें:

```sql
-- Create frontend_content table
CREATE TABLE IF NOT EXISTS frontend_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  section TEXT UNIQUE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_frontend_content_section ON frontend_content(section);

-- Enable Row Level Security
ALTER TABLE frontend_content ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access
DROP POLICY IF EXISTS "Public content is viewable by everyone" ON frontend_content;
CREATE POLICY "Public content is viewable by everyone"
ON frontend_content FOR SELECT
USING (true);

-- Policy: Allow insert/update (for admin panel)
DROP POLICY IF EXISTS "Admins can manage content" ON frontend_content;
CREATE POLICY "Admins can manage content"
ON frontend_content FOR ALL
USING (true);

-- Auto-update timestamp function
CREATE OR REPLACE FUNCTION update_frontend_content_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_frontend_content_timestamp ON frontend_content;
CREATE TRIGGER update_frontend_content_timestamp
BEFORE UPDATE ON frontend_content
FOR EACH ROW
EXECUTE FUNCTION update_frontend_content_updated_at();
```

---

## ✅ Step 2: Verify Table Created

1. Supabase Dashboard में **Table Editor** खोलें
2. Left sidebar में `frontend_content` table दिखनी चाहिए
3. अगर दिख रही है, तो ✅ Success!

---

## ✅ Step 3: Test Admin Panel

1. Browser में `/admin/content` page खोलें
2. कोई भी section edit करें (जैसे Hero section)
3. "Save Hero" button click करें
4. अगर "Content saved successfully!" message आए, तो ✅ Working!

---

## 🔧 Troubleshooting

### Error: "Database table not found"

**Solution:**
- Step 1 को फिर से follow करें
- SQL Editor में error check करें
- Table Editor में table verify करें

### Error: "Permission denied" या "RLS policy"

**Solution:**
Supabase SQL Editor में यह run करें:

```sql
-- Fix RLS policies
DROP POLICY IF EXISTS "Admins can manage content" ON frontend_content;
CREATE POLICY "Admins can manage content"
ON frontend_content FOR ALL
USING (true);
```

### Error: "Database not available"

**Solution:**
1. `.env.local` file check करें:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

2. Development server restart करें:
   ```bash
   npm run dev
   ```

### Still Not Working?

1. **Browser Console** check करें (F12)
2. **Network Tab** में API request check करें
3. Error message को note करें
4. Supabase **Logs** check करें (Dashboard → Logs)

---

## 📝 Quick Checklist

- [ ] Supabase project created
- [ ] Environment variables configured (`.env.local`)
- [ ] `frontend_content` table created
- [ ] RLS policies set correctly
- [ ] Development server running
- [ ] Admin panel accessible at `/admin/content`
- [ ] Content save working

---

## 🎉 Success!

अगर सब कुछ working है, तो:
- ✅ Admin panel से content edit कर सकते हैं
- ✅ Changes automatically frontend पर reflect होंगे
- ✅ No code changes needed!

---

## 💡 Tips

1. **First Time Setup**: Table create करने के बाद, admin panel से default content save करें
2. **Backup**: Important content का backup रखें
3. **Testing**: Changes save करने के बाद, homepage refresh करके verify करें

---

**Need Help?** 
- Check browser console for detailed errors
- Verify Supabase connection in `.env.local`
- Make sure table and policies are created correctly

