# 📊 Complete Database Schema Documentation

## Story AI Finder Hub - Supabase Database

Complete PostgreSQL database schema for the Story AI Finder Hub platform using Supabase.

---

## 🚀 Quick Setup

### Step 1: Setup Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for your database to be provisioned (~2 minutes)
3. Note down your Project URL and anon/public key

### Step 2: Run Database Schema
1. Open Supabase Dashboard → SQL Editor
2. Copy the entire contents of `supabase_complete_database.sql`
3. Paste and click **RUN**
4. Wait for "Success" message

### Step 3: Configure Environment Variables
Add these to your `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

---

## 📋 Database Tables Overview

### **1. user_profiles** 
Extended user data beyond Supabase Auth

**Purpose**: Store additional user information, credits, subscriptions, preferences, and stats

**Key Fields**:
- `credits`: Story generation credits
- `subscription_plan`: free/premium/vip
- `role`: user/admin/moderator
- `favorite_genres`: Array of preferred genres
- `stats`: Stories generated, views, likes

**Relationships**:
- Links to `auth.users` (Supabase Auth)
- Referenced by stories, blog_posts, transactions

---

### **2. stories**
AI-generated stories with full metadata

**Purpose**: Store all generated stories with prompts, content, and engagement stats

**Key Fields**:
- `content`: Full story text
- `prompt_*`: All generation parameters (tropes, tone, characters, etc.)
- `stats`: Views, likes, bookmarks, shares, downloads
- `status`: draft/published/archived
- `is_public`: Visibility control

**Relationships**:
- Belongs to user (author)
- Has many comments, likes, bookmarks

**Special Features**:
- Auto-calculates word count and reading time
- Auto-generates SEO-friendly slug
- Full-text search enabled
- RLS policies for privacy

---

### **3. categories**
Hierarchical category system

**Purpose**: Organize stories and blog posts into categories

**Key Fields**:
- `type`: story/blog
- `parent_id`: For nested categories
- `stats`: Post count, views, likes
- `sort_order`: Display ordering

**Relationships**:
- Self-referencing (parent-child)
- Used by stories and blog posts

---

### **4. tags**
Flexible tagging system

**Purpose**: Tag-based content discovery and filtering

**Key Fields**:
- `type`: story/blog
- `usage_count`: Popularity tracking
- `stats`: Views and likes from tagged content

**Special Features**:
- Trigram search for fuzzy matching
- Auto-updates usage statistics

---

### **5. blog_posts**
CMS for blog articles

**Purpose**: Content management for blog section

**Key Fields**:
- `status`: draft/published/scheduled
- `is_featured`: Highlight important posts
- `metadata`: Word count, reading time, SEO data
- `stats`: Engagement metrics

**Relationships**:
- Belongs to author (user)
- Has many comments, likes

**Special Features**:
- Auto-calculates metadata
- SEO optimization fields
- Publishing schedule support

---

### **6. comments**
Comment system for stories and blogs

**Purpose**: User engagement through comments

**Key Fields**:
- `story_id` OR `blog_post_id`: Content reference
- `parent_id`: For comment replies
- `is_edited`: Track edits
- `likes`: Comment engagement

**Relationships**:
- Belongs to story OR blog_post
- Belongs to user
- Self-referencing for replies

**Special Features**:
- Nested replies support
- Auto-updates parent content's comment count
- Creates notifications

---

### **7. bookmarks**
Save content for later

**Purpose**: Allow users to bookmark stories and blog posts

**Key Fields**:
- `folder`: Organize bookmarks
- `notes`: Personal notes on bookmarked content

**Relationships**:
- Belongs to user
- References story OR blog_post

**Special Features**:
- Unique constraint (can't bookmark twice)
- Auto-updates content bookmark count
- Folder organization

---

### **8. likes**
Like system for all content types

**Purpose**: Track likes on stories, blog posts, and comments

**Key Fields**:
- One of: `story_id`, `blog_post_id`, `comment_id`

**Relationships**:
- Belongs to user
- References story OR blog_post OR comment

**Special Features**:
- Unique constraint (can't like twice)
- Auto-updates parent content's like count
- Creates notifications

---

### **9. follows**
User following system

**Purpose**: Social network feature - follow authors

**Key Fields**:
- `follower_id`: User who follows
- `following_id`: User being followed

**Relationships**:
- Two user references (follower/following)

**Special Features**:
- Can't follow yourself
- Unique constraint
- Creates follow notifications

---

### **10. transactions**
Payment and credit tracking

**Purpose**: Track all financial transactions and credit movements

**Key Fields**:
- `type`: credit_purchase/subscription/refund/bonus/story_generation
- `amount`: Money amount
- `credits`: Credits added/deducted
- `payment_method`: stripe/paypal/razorpay/free/admin
- `status`: pending/completed/failed/cancelled/refunded

**Relationships**:
- Belongs to user

**Special Features**:
- Complete audit trail
- Metadata storage for payment details
- Revenue analytics support

---

### **11. contact_messages**
Contact form submissions

**Purpose**: Store messages from contact form

**Key Fields**:
- `status`: new/read/replied/archived
- `admin_notes`: Internal notes

**Relationships**:
- Optional user reference (if logged in)

**Special Features**:
- Works for both logged-in and anonymous users
- Admin can track response status

---

### **12. notifications**
In-app notification system

**Purpose**: Notify users of important events

**Key Fields**:
- `type`: like/comment/follow/mention/system/credit/subscription
- `action_url`: Link to related content
- `is_read`: Read status

**Relationships**:
- Belongs to user (recipient)
- Optional references to related content

**Special Features**:
- Auto-created by triggers
- Supports multiple notification types
- Real-time updates ready

---

### **13. admin_logs**
Audit trail for admin actions

**Purpose**: Track all admin actions for security and compliance

**Key Fields**:
- `action`: What was done
- `resource_type` & `resource_id`: What was affected
- `changes`: JSONB of changes made
- `ip_address` & `user_agent`: Context

**Relationships**:
- References admin user

**Special Features**:
- Complete audit trail
- Only visible to admins
- Tracks all resource modifications

---

## 🔐 Row Level Security (RLS)

All tables have RLS enabled for security. Key policies:

### Public Access
- ✅ Published stories and blog posts
- ✅ User profiles (read-only)
- ✅ Categories and tags

### Authenticated Users
- ✅ Create stories, comments, likes
- ✅ Follow other users
- ✅ Bookmark content

### Owner Access
- ✅ Users can edit their own content
- ✅ Users can delete their own content
- ✅ Users see their own transactions

### Admin Access
- ✅ View admin logs
- ✅ Access all content (via service role)

---

## ⚡ Automatic Triggers

### Statistics Updates
- **Like Counter**: Auto-updates when likes added/removed
- **Bookmark Counter**: Auto-updates when bookmarks added/removed
- **Comment Counter**: Auto-updates when comments added/removed

### Metadata Calculation
- **Word Count**: Auto-calculated on save
- **Reading Time**: Based on 200 words/minute
- **Slug Generation**: Auto-generated from title

### Notifications
- **Like Notifications**: When someone likes your content
- **Comment Notifications**: When someone comments on your content
- **Follow Notifications**: When someone follows you

### Timestamps
- **Updated At**: Auto-updated on every change
- **Published At**: Set when status changes to published
- **Processed At**: Set when transaction completes

---

## 🛠️ Helper Functions

### User Stats
```sql
-- Get follower count
SELECT get_follower_count('user-uuid');

-- Get following count
SELECT get_following_count('user-uuid');
```

### Content Checks
```sql
-- Check if user liked story
SELECT has_user_liked('user-uuid', 'story-uuid', NULL, NULL);

-- Check if user bookmarked blog post
SELECT has_user_bookmarked('user-uuid', NULL, 'blog-post-uuid');
```

### Credit Management
```sql
-- Deduct credits (returns true if successful)
SELECT deduct_user_credits('user-uuid', 1, 'Generated a story');

-- Add credits (admin function)
SELECT add_user_credits('user-uuid', 10, 'Bonus credits');
```

---

## 📊 Useful Views

### Popular Stories
```sql
SELECT * FROM popular_stories
LIMIT 10;
```
Returns stories sorted by popularity score (views + likes + bookmarks + comments)

### Trending Stories
```sql
SELECT * FROM trending_stories
LIMIT 10;
```
Returns popular stories from last 7 days

### User Statistics
```sql
SELECT * FROM user_statistics
WHERE id = 'user-uuid';
```
Returns comprehensive user stats (stories, views, likes, followers)

---

## 🔍 Common Queries

### Get User's Stories with Stats
```sql
SELECT s.*, 
  (SELECT COUNT(*) FROM likes WHERE story_id = s.id) as likes_count,
  (SELECT COUNT(*) FROM bookmarks WHERE story_id = s.id) as bookmarks_count,
  (SELECT COUNT(*) FROM comments WHERE story_id = s.id) as comments_count
FROM stories s
WHERE s.user_id = 'user-uuid'
  AND s.is_deleted = false
ORDER BY s.created_at DESC;
```

### Get User's Feed (Stories from followed users)
```sql
SELECT s.*, u.username, u.avatar_url
FROM stories s
JOIN user_profiles u ON s.user_id = u.id
WHERE s.user_id IN (
  SELECT following_id FROM follows WHERE follower_id = 'current-user-uuid'
)
  AND s.status = 'published'
  AND s.is_public = true
  AND s.is_deleted = false
ORDER BY s.published_at DESC
LIMIT 20;
```

### Get User's Bookmarks with Content
```sql
SELECT b.*, s.title, s.content, s.word_count
FROM bookmarks b
JOIN stories s ON b.story_id = s.id
WHERE b.user_id = 'user-uuid'
ORDER BY b.created_at DESC;
```

### Search Stories
```sql
SELECT s.*, 
  ts_rank(
    to_tsvector('english', s.title || ' ' || s.content),
    plainto_tsquery('english', 'search term')
  ) as rank
FROM stories s
WHERE to_tsvector('english', s.title || ' ' || s.content) @@ plainto_tsquery('english', 'search term')
  AND s.status = 'published'
  AND s.is_public = true
  AND s.is_deleted = false
ORDER BY rank DESC, s.views DESC
LIMIT 20;
```

### Get Notifications
```sql
SELECT n.*,
  u.username as from_username,
  u.avatar_url as from_avatar
FROM notifications n
LEFT JOIN user_profiles u ON n.related_user_id = u.id
WHERE n.user_id = 'user-uuid'
ORDER BY n.created_at DESC
LIMIT 50;
```

### Admin Dashboard Stats
```sql
SELECT 
  (SELECT COUNT(*) FROM user_profiles) as total_users,
  (SELECT COUNT(*) FROM stories WHERE is_deleted = false) as total_stories,
  (SELECT COUNT(*) FROM stories WHERE status = 'published' AND is_public = true) as published_stories,
  (SELECT COUNT(*) FROM blog_posts WHERE status = 'published') as published_blogs,
  (SELECT SUM(views) FROM stories) as total_views,
  (SELECT SUM(likes) FROM stories) as total_likes,
  (SELECT COUNT(*) FROM transactions WHERE status = 'completed') as completed_transactions,
  (SELECT SUM(amount) FROM transactions WHERE status = 'completed' AND type IN ('credit_purchase', 'subscription')) as total_revenue;
```

---

## 🔄 Real-time Subscriptions

Supabase supports real-time subscriptions. Examples:

### Subscribe to New Stories
```javascript
const subscription = supabase
  .channel('stories')
  .on('postgres_changes', 
    { event: 'INSERT', schema: 'public', table: 'stories' },
    (payload) => {
      console.log('New story:', payload.new);
    }
  )
  .subscribe();
```

### Subscribe to User Notifications
```javascript
const subscription = supabase
  .channel('notifications')
  .on('postgres_changes',
    { 
      event: 'INSERT', 
      schema: 'public', 
      table: 'notifications',
      filter: `user_id=eq.${userId}`
    },
    (payload) => {
      console.log('New notification:', payload.new);
      // Show toast or update UI
    }
  )
  .subscribe();
```

---

## 📈 Indexes & Performance

### Optimized for:
- ✅ User's own content queries
- ✅ Public story listings
- ✅ Full-text search
- ✅ Tag and category filtering
- ✅ Recent content (time-based)
- ✅ Popular content (stats-based)
- ✅ User relationships (follows)

### Index Types Used:
- **B-tree**: Standard indexes for equality and range queries
- **GIN**: Arrays (tags, categories) and full-text search
- **Partial**: Filtered indexes for specific conditions
- **Composite**: Multiple columns for complex queries

---

## 🔒 Security Best Practices

1. **Always use RLS**: Never disable Row Level Security
2. **Service Role**: Only use service role key on server-side
3. **Validate Input**: Check data on both client and server
4. **Rate Limiting**: Implement on API routes
5. **SQL Injection**: Use parameterized queries (Supabase handles this)
6. **Audit Logs**: Track admin actions in admin_logs table

---

## 🧪 Testing Your Setup

After running the SQL file:

### 1. Check Tables
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```
Should show all 13 tables.

### 2. Test RLS
Try querying stories without authentication - should only return public ones.

### 3. Test Triggers
Create a story and check if word_count is auto-calculated.

### 4. Test User Creation
Sign up a new user and verify profile is auto-created with 10 credits.

---

## 🚨 Troubleshooting

### Issue: Tables not created
**Solution**: Check for syntax errors in SQL Editor. Run in smaller chunks if needed.

### Issue: RLS blocking all queries
**Solution**: Make sure you're passing the auth token in API calls.

### Issue: Triggers not firing
**Solution**: Check trigger names for conflicts. Drop existing triggers if re-running.

### Issue: Foreign key violations
**Solution**: Ensure auth.users exists before creating profiles.

---

## 📦 Migration from Mongoose

If you were using Mongoose (MongoDB) before:

| Mongoose | Supabase |
|----------|----------|
| Schema | Table Structure |
| Model | Table with RLS |
| Virtual | Function/View |
| Pre-save hook | Before Trigger |
| Post-save hook | After Trigger |
| Populate | JOIN query |
| Indexes | CREATE INDEX |

---

## 🎯 Next Steps

1. ✅ Run `supabase_complete_database.sql` in SQL Editor
2. ✅ Configure environment variables
3. ✅ Test authentication flow
4. ✅ Create API routes for:
   - Story generation
   - User profile updates
   - Payment processing
   - Social features (like, bookmark, follow)
5. ✅ Implement real-time features
6. ✅ Add admin dashboard queries
7. ✅ Set up monitoring and analytics

---

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Full-Text Search](https://www.postgresql.org/docs/current/textsearch.html)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Real-time](https://supabase.com/docs/guides/realtime)

---

## 🤝 Support

Need help? Check:
- Supabase Dashboard → Logs (for errors)
- Supabase Dashboard → Database → Roles (for permissions)
- Supabase Dashboard → API Docs (for auto-generated API)

---

**Database Version**: 1.0.0  
**Last Updated**: November 2025  
**PostgreSQL Version**: 15+  
**Supabase Compatible**: Yes

---

Made with ❤️ for Story AI Finder Hub

