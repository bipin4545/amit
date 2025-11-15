# 🚀 Database Setup Guide - Quick Start

Complete setup guide for Story AI Finder Hub Supabase Database

---

## ✅ Prerequisites

- [ ] Supabase account ([signup here](https://supabase.com))
- [ ] Node.js 18+ installed
- [ ] Project cloned locally

---

## 📝 Step-by-Step Setup

### Step 1: Create Supabase Project (5 minutes)

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **"New Project"**
3. Fill in details:
   - **Name**: `story-ai-finder-hub`
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users
   - **Plan**: Free tier is fine for development
4. Click **"Create new project"**
5. Wait ~2 minutes for setup to complete

---

### Step 2: Get Your API Keys

1. In your Supabase project dashboard
2. Go to **Settings** → **API**
3. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (long string starting with `eyJ...`)
   - **service_role key** (keep this secret!)

---

### Step 3: Configure Environment Variables

Create/update `.env.local` file in your project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# OpenAI (for story generation)
OPENAI_API_KEY=your-openai-api-key

# Payment Gateways (optional, for later)
STRIPE_SECRET_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

**Important**: 
- ✅ DO commit `.env.example` (without real values)
- ❌ DON'T commit `.env.local` (add to .gitignore)

---

### Step 4: Run Database Schema

1. Open your Supabase project dashboard
2. Go to **SQL Editor** (left sidebar)
3. Click **"New Query"**
4. Open `supabase_complete_database.sql` from this project
5. Copy ALL contents (Ctrl+A, Ctrl+C)
6. Paste into SQL Editor
7. Click **"Run"** button (or press Ctrl+Enter)
8. Wait ~30 seconds

**Expected Result**: 
```
Success. No rows returned
```

**If you see errors**:
- Check if you copied the entire file
- Try running in smaller sections
- Make sure your database is fully initialized

---

### Step 5: Verify Setup

#### Check Tables Created

Run this query in SQL Editor:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

**Expected Output**: 13 tables
- admin_logs
- blog_posts
- bookmarks
- categories
- comments
- contact_messages
- follows
- likes
- notifications
- stories
- tags
- transactions
- user_profiles

#### Check RLS Policies

Run this query:

```sql
SELECT tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename;
```

You should see multiple policies for each table.

#### Check Triggers

Run this query:

```sql
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table;
```

You should see triggers like:
- `on_auth_user_created`
- `update_stories_updated_at`
- `trigger_update_story_likes`
- etc.

---

### Step 6: Test Database

#### Test 1: Create Test User

1. In Supabase Dashboard → **Authentication** → **Users**
2. Click **"Add user"** → **"Create new user"**
3. Enter:
   - **Email**: test@example.com
   - **Password**: TestPassword123!
   - **Auto Confirm**: ✅ Check this
4. Click **"Create user"**

#### Test 2: Check Profile Auto-Creation

Run in SQL Editor:

```sql
SELECT * FROM user_profiles 
WHERE id = (SELECT id FROM auth.users WHERE email = 'test@example.com');
```

**Expected**: Should show 1 row with:
- `credits: 10`
- `subscription_plan: 'free'`
- Auto-generated username

✅ If you see this, your database is working perfectly!

---

### Step 7: Test in Your Application

1. Start your development server:
```bash
npm run dev
```

2. Visit: `http://localhost:3000`

3. Try to sign up with a new account

4. Check if:
   - ✅ Account created successfully
   - ✅ You're redirected after signup
   - ✅ Profile shows 10 credits

---

## 🔧 Troubleshooting

### Issue: "relation does not exist"

**Problem**: Table not created  
**Solution**: Re-run the SQL file completely

```sql
-- First, drop all existing tables if needed
DROP TABLE IF EXISTS admin_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
-- ... (drop all tables)

-- Then run the complete schema again
```

---

### Issue: "permission denied for table"

**Problem**: RLS blocking your queries  
**Solution**: 

1. Check if you're authenticated:
```javascript
const { data: { user } } = await supabase.auth.getUser()
console.log('Current user:', user)
```

2. If testing as admin, use service role key on server-side only

---

### Issue: "duplicate key value violates unique constraint"

**Problem**: Trying to insert duplicate data  
**Solution**: 

1. Check if record already exists
2. Use `upsert` instead of `insert`:
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .upsert({ id: userId, username: 'newuser' })
```

---

### Issue: Trigger not firing

**Problem**: Auto-calculations not working  
**Solution**:

1. Check trigger exists:
```sql
SELECT * FROM information_schema.triggers 
WHERE trigger_name = 'trigger_calculate_story_metadata';
```

2. If missing, re-create trigger from SQL file

---

### Issue: Can't see other users' public stories

**Problem**: RLS policy too strict  
**Solution**:

Check policy with:
```sql
SELECT * FROM pg_policies 
WHERE tablename = 'stories';
```

Should have policy: "Public published stories are viewable by everyone"

---

## 📊 Database Management

### Backup Your Database

```sql
-- From terminal (requires PostgreSQL client)
pg_dump -h db.xxxxx.supabase.co -U postgres -d postgres > backup.sql
```

Or use Supabase Dashboard → Database → Backups

---

### Reset Database (Development Only!)

⚠️ **WARNING**: This deletes ALL data!

```sql
-- Drop all tables
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

-- Then re-run supabase_complete_database.sql
```

---

### Monitor Database

1. **Performance**: Dashboard → Database → Performance
2. **Logs**: Dashboard → Logs
3. **Storage**: Dashboard → Database → Disk usage

---

## 🎯 Next Steps After Setup

### 1. Create Admin User

```sql
UPDATE user_profiles 
SET role = 'admin' 
WHERE id = 'your-user-id';
```

### 2. Add Sample Categories

Already done! Check:
```sql
SELECT * FROM categories ORDER BY type, sort_order;
```

### 3. Test Story Generation

1. Login to your app
2. Go to Create Story page
3. Fill in prompts
4. Generate story
5. Check:
   - Credits deducted?
   - Story saved?
   - Word count calculated?

### 4. Test Social Features

1. Create 2 test accounts
2. Follow each other
3. Like a story
4. Check notifications table:
```sql
SELECT * FROM notifications ORDER BY created_at DESC;
```

### 5. Setup Real-time (Optional)

Enable real-time for notifications:

```javascript
// In your app
const channel = supabase
  .channel('notifications')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'notifications',
    filter: `user_id=eq.${userId}`
  }, (payload) => {
    console.log('New notification!', payload)
  })
  .subscribe()
```

### 6. Configure Email Templates

1. Dashboard → Authentication → Email Templates
2. Customize:
   - Confirmation email
   - Password reset email
   - Magic link email

---

## 📈 Performance Optimization

### Enable Additional Indexes (if needed)

```sql
-- For searching stories by multiple tags
CREATE INDEX idx_stories_tags_gin ON stories USING GIN(tags);

-- For user activity queries
CREATE INDEX idx_stories_user_created ON stories(user_id, created_at DESC);

-- For trending content
CREATE INDEX idx_stories_recent_popular ON stories(created_at DESC, views DESC) 
WHERE status = 'published' AND is_public = true;
```

### Enable Statement Timeout

```sql
ALTER DATABASE postgres SET statement_timeout = '30s';
```

---

## 🔒 Security Checklist

- [ ] Environment variables set correctly
- [ ] Service role key NOT exposed to client
- [ ] RLS enabled on all tables
- [ ] Email confirmation required for signup
- [ ] Rate limiting on API routes
- [ ] Input validation on all forms
- [ ] Admin actions logged in admin_logs

---

## 📚 Useful Commands Reference

### Query Examples

```sql
-- Get all stories by user
SELECT * FROM stories 
WHERE user_id = 'user-uuid' 
AND is_deleted = false 
ORDER BY created_at DESC;

-- Get user's feed (stories from followed users)
SELECT s.*, u.username 
FROM stories s
JOIN user_profiles u ON s.user_id = u.id
WHERE s.user_id IN (
  SELECT following_id FROM follows WHERE follower_id = 'user-uuid'
)
AND s.status = 'published' 
AND s.is_public = true
ORDER BY s.published_at DESC
LIMIT 20;

-- Get trending stories
SELECT * FROM trending_stories LIMIT 10;

-- Get user stats
SELECT * FROM user_statistics WHERE id = 'user-uuid';

-- Check credit balance
SELECT credits FROM user_profiles WHERE id = 'user-uuid';

-- Deduct credits
SELECT deduct_user_credits('user-uuid', 1, 'Generated story');

-- Add bonus credits (admin)
SELECT add_user_credits('user-uuid', 10, 'Signup bonus');
```

---

## 🎉 Success!

If you've completed all steps and tests passed, your database is ready!

**What you have now**:
- ✅ Complete database schema with 13 tables
- ✅ Row Level Security for data protection
- ✅ Automatic triggers for stats updates
- ✅ Notification system
- ✅ Credit management
- ✅ Social features (likes, follows, bookmarks)
- ✅ Full-text search
- ✅ Admin logging

---

## 📞 Need Help?

- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **SQL Editor**: Try queries directly in Supabase Dashboard
- **Community**: Supabase Discord

---

## 📝 Quick Reference

### Table Relationships

```
auth.users (Supabase Auth)
    ↓ 1:1
user_profiles
    ↓ 1:N
stories ← comments
    ↓ N:M
likes, bookmarks
    
follows (N:M self-referencing on users)
transactions (N:1 with users)
notifications (N:1 with users)
```

### Important Files

- `supabase_complete_database.sql` - Complete database schema
- `DATABASE_SCHEMA.md` - Detailed documentation
- `app/lib/database.types.ts` - TypeScript definitions
- `app/lib/supabase.ts` - Type-safe Supabase client
- `.env.local` - Environment variables (create this)

---

**Setup Time**: ~15 minutes  
**Difficulty**: Easy  
**Status**: ✅ Production Ready

Happy coding! 🚀

