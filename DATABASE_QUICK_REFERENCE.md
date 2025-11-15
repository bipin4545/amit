# ⚡ Database Quick Reference

Quick cheat sheet for Story AI Finder Hub database.

---

## 📋 Tables (13 Total)

| # | Table | Purpose | Key Fields |
|---|-------|---------|------------|
| 1 | `user_profiles` | User data | credits, subscription_plan, role |
| 2 | `stories` | AI stories | title, content, prompt_*, stats |
| 3 | `blog_posts` | Blog articles | title, content, status |
| 4 | `categories` | Organization | name, type (story/blog) |
| 5 | `tags` | Tagging | name, usage_count |
| 6 | `comments` | Comments | content, parent_id |
| 7 | `likes` | Likes | user_id, story/blog/comment_id |
| 8 | `bookmarks` | Saved items | user_id, story/blog_id, folder |
| 9 | `follows` | Following | follower_id, following_id |
| 10 | `transactions` | Payments | type, amount, credits, status |
| 11 | `notifications` | Alerts | type, message, is_read |
| 12 | `contact_messages` | Contact | name, email, message, status |
| 13 | `admin_logs` | Audit trail | action, resource_type, changes |

---

## 🔑 Key Relationships

```
user_profiles
├── stories (1:N) - has many stories
├── blog_posts (1:N) - has many blog posts
├── comments (1:N) - has many comments
├── likes (1:N) - has many likes
├── bookmarks (1:N) - has many bookmarks
├── follows (N:M) - follows/followed by users
└── transactions (1:N) - has many transactions

stories/blog_posts
├── comments (1:N)
├── likes (1:N)
└── bookmarks (1:N)
```

---

## 🛠️ Helper Functions

```sql
-- Credit Management
SELECT deduct_user_credits('user-id', 1, 'Story generation');
SELECT add_user_credits('user-id', 10, 'Bonus credits');

-- Social Stats
SELECT get_follower_count('user-id');
SELECT get_following_count('user-id');

-- Content Checks
SELECT has_user_liked('user-id', 'story-id', NULL, NULL);
SELECT has_user_bookmarked('user-id', 'story-id', NULL);
```

---

## 📊 Views

```sql
-- Popular stories (all time)
SELECT * FROM popular_stories LIMIT 10;

-- Trending stories (last 7 days)
SELECT * FROM trending_stories LIMIT 10;

-- User statistics
SELECT * FROM user_statistics WHERE id = 'user-id';
```

---

## 🔍 Common Queries

### Get User's Stories
```sql
SELECT * FROM stories 
WHERE user_id = 'user-id' 
AND is_deleted = false
ORDER BY created_at DESC;
```

### Get Public Stories
```sql
SELECT * FROM stories 
WHERE status = 'published' 
AND is_public = true 
AND is_deleted = false
ORDER BY published_at DESC
LIMIT 20;
```

### Get User Feed
```sql
SELECT s.* FROM stories s
WHERE s.user_id IN (
  SELECT following_id FROM follows WHERE follower_id = 'user-id'
)
AND s.status = 'published'
ORDER BY s.published_at DESC;
```

### Search Stories
```sql
SELECT * FROM stories
WHERE to_tsvector('english', title || ' ' || content) 
  @@ plainto_tsquery('english', 'search term')
AND status = 'published'
ORDER BY views DESC;
```

### Get Notifications
```sql
SELECT * FROM notifications 
WHERE user_id = 'user-id' 
AND is_read = false
ORDER BY created_at DESC;
```

---

## 🔐 Row Level Security (RLS)

### Stories
- ✅ **SELECT**: Public published stories + own stories
- ✅ **INSERT**: Authenticated users (own stories)
- ✅ **UPDATE**: Own stories only
- ✅ **DELETE**: Own stories only

### User Profiles
- ✅ **SELECT**: Everyone (public profiles)
- ✅ **UPDATE**: Own profile only

### Likes/Bookmarks/Follows
- ✅ **SELECT**: Everyone
- ✅ **INSERT**: Authenticated users
- ✅ **DELETE**: Own records only

### Transactions
- ✅ **SELECT**: Own transactions only

---

## ⚡ Automatic Triggers

| Trigger | Action | What It Does |
|---------|--------|--------------|
| `on_auth_user_created` | User signs up | Creates profile with 10 credits |
| `update_*_updated_at` | Record updated | Sets updated_at timestamp |
| `calculate_story_metadata` | Story saved | Calculates word count, reading time, slug |
| `calculate_blog_metadata` | Blog saved | Calculates word count, reading time, slug |
| `update_story_likes` | Like added/removed | Updates story likes counter |
| `update_story_bookmarks` | Bookmark added/removed | Updates story bookmarks counter |
| `update_comments_count` | Comment added/removed | Updates parent comments counter |
| `create_like_notification` | Content liked | Creates notification for owner |
| `create_comment_notification` | Comment added | Creates notification for owner |
| `create_follow_notification` | User followed | Creates notification for followed user |

---

## 📦 TypeScript Types

```typescript
import { supabase } from '@/lib/supabase';
import type { 
  Story, 
  UserProfile,
  InsertStory,
  UpdateStory 
} from '@/lib/database.types';

// Type-safe queries
const { data } = await supabase
  .from('stories')
  .select('*')
  .eq('user_id', userId);

const stories: Story[] = data || [];
```

---

## 🚀 Quick Commands

### Setup
```bash
# 1. Create .env.local
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key

# 2. Run SQL in Supabase Dashboard
# Copy supabase_complete_database.sql → SQL Editor → Run

# 3. Verify
SELECT COUNT(*) FROM information_schema.tables 
WHERE table_schema = 'public';
-- Should return 13
```

### Testing
```sql
-- Create test user → Check profile auto-created
SELECT * FROM user_profiles WHERE id = 'test-user-id';

-- Create test story → Check metadata auto-calculated
INSERT INTO stories (user_id, title, content, status) 
VALUES ('user-id', 'Test', 'Content here...', 'draft');

-- Check word count populated
SELECT title, word_count, reading_time FROM stories 
WHERE user_id = 'user-id';
```

---

## 📊 Admin Queries

### Dashboard Stats
```sql
SELECT 
  (SELECT COUNT(*) FROM user_profiles) as users,
  (SELECT COUNT(*) FROM stories WHERE is_deleted = false) as stories,
  (SELECT SUM(views) FROM stories) as total_views,
  (SELECT SUM(amount) FROM transactions WHERE status = 'completed') as revenue;
```

### Recent Activity
```sql
-- Recent signups
SELECT full_name, email, created_at 
FROM user_profiles 
ORDER BY created_at DESC 
LIMIT 10;

-- Recent stories
SELECT s.title, u.username, s.created_at
FROM stories s
JOIN user_profiles u ON s.user_id = u.id
ORDER BY s.created_at DESC
LIMIT 10;

-- Recent transactions
SELECT t.description, t.amount, u.username, t.created_at
FROM transactions t
JOIN user_profiles u ON t.user_id = u.id
ORDER BY t.created_at DESC
LIMIT 10;
```

---

## 🔧 Maintenance

### Backup
```bash
# In Supabase Dashboard
Settings → Database → Backups → Download
```

### Reset (Dev Only)
```sql
-- ⚠️ WARNING: Deletes all data!
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
-- Then re-run supabase_complete_database.sql
```

### Add Admin Role
```sql
UPDATE user_profiles 
SET role = 'admin' 
WHERE id = 'user-id';
```

### Give Bonus Credits
```sql
SELECT add_user_credits('user-id', 50, 'Promotion bonus');
```

---

## 🐛 Troubleshooting

| Error | Solution |
|-------|----------|
| "relation does not exist" | Re-run SQL schema file |
| "permission denied" | Check RLS policies, ensure authenticated |
| "duplicate key" | Use upsert or check if exists first |
| "trigger not found" | Re-run complete SQL file |
| "function does not exist" | Functions may not be created, re-run SQL |

---

## 📁 Files Reference

| File | Purpose | Use When |
|------|---------|----------|
| `supabase_complete_database.sql` | Database schema | Initial setup |
| `DATABASE_SETUP_GUIDE.md` | Step-by-step guide | Setting up |
| `DATABASE_SCHEMA.md` | Full documentation | Understanding |
| `DATABASE_FILES_SUMMARY.md` | Overview | Reference |
| `DATABASE_QUICK_REFERENCE.md` | Cheat sheet | Daily use (this file) |
| `app/lib/database.types.ts` | TypeScript types | Coding |
| `app/lib/supabase.ts` | Type-safe client | Coding |

---

## ✅ Pre-Launch Checklist

- [ ] All 13 tables created
- [ ] RLS enabled on all tables
- [ ] Triggers working correctly
- [ ] Test user can signup
- [ ] Test story generation works
- [ ] Credits deduct properly
- [ ] Notifications create automatically
- [ ] Like/bookmark updates counters
- [ ] Environment variables set
- [ ] TypeScript types working
- [ ] Admin user created
- [ ] Sample data added (optional)

---

## 🎯 Performance Tips

1. **Use Indexes**: Already created for common queries
2. **Limit Results**: Always use LIMIT on large tables
3. **Use Views**: For complex queries (trending, popular)
4. **Pagination**: Don't load all records at once
5. **Real-time**: Enable only for necessary features
6. **Select Specific**: Use `select('id, title')` not `select('*')`

---

## 🔐 Security Reminders

- ✅ RLS enabled everywhere
- ✅ Service role key server-side only
- ✅ Validate all user input
- ✅ Rate limit API endpoints
- ✅ Log admin actions
- ✅ Regular backups

---

**Quick Links**:
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

---

**Need Help?** Check `DATABASE_SCHEMA.md` for detailed explanations!

**Status**: ✅ Production Ready  
**Version**: 1.0.0  
**Last Updated**: Nov 2025

