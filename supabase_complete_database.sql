-- =====================================================
-- COMPLETE SUPABASE DATABASE SETUP
-- Story AI Finder Hub - Full Database Schema
-- =====================================================
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For better text search

-- =====================================================
-- TABLE 1: USER PROFILES (Extended Auth)
-- =====================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  
  -- Credits & Subscription
  credits INTEGER DEFAULT 50 CHECK (credits >= 0),
  subscription_plan TEXT DEFAULT 'free' CHECK (subscription_plan IN ('free', 'plus', 'premium')),
  subscription_expires_at TIMESTAMP WITH TIME ZONE,
  
  -- User Role
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
  
  -- Preferences
  favorite_genres TEXT[] DEFAULT '{}',
  default_spiciness INTEGER DEFAULT 3 CHECK (default_spiciness >= 1 AND default_spiciness <= 5),
  default_pace TEXT DEFAULT 'Medium Story (1000-2000 words)',
  
  -- Statistics
  stories_generated INTEGER DEFAULT 0,
  total_views INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  
  -- Account Status
  is_email_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Profiles RLS Policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON user_profiles;
CREATE POLICY "Public profiles are viewable by everyone"
ON user_profiles FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
CREATE POLICY "Users can update their own profile"
ON user_profiles FOR UPDATE
USING (auth.uid() = id);

-- Auto-create profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, username, credits, subscription_plan)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    split_part(NEW.email, '@', 1) || '_' || substr(NEW.id::text, 1, 8),
    50,  -- Default 50 credits for free plan
    'free'  -- Default to free plan
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 2: STORIES
-- =====================================================
CREATE TABLE IF NOT EXISTS stories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Story Content
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  content TEXT NOT NULL,
  excerpt TEXT CHECK (char_length(excerpt) <= 500),
  slug TEXT UNIQUE,
  
  -- AI Generation Prompt Data
  prompt_tropes TEXT[] DEFAULT '{}',
  prompt_tone TEXT[] DEFAULT '{}',
  prompt_characters TEXT[] DEFAULT '{}',
  prompt_setting TEXT[] DEFAULT '{}',
  prompt_orientation TEXT[] DEFAULT '{}',
  prompt_pace TEXT,
  prompt_spiciness TEXT,
  prompt_custom_input TEXT,
  
  -- Metadata
  word_count INTEGER DEFAULT 0,
  reading_time INTEGER DEFAULT 0, -- in minutes
  language TEXT DEFAULT 'en',
  ai_model TEXT DEFAULT 'gpt-4o-mini',
  
  -- Organization
  tags TEXT[] DEFAULT '{}',
  categories TEXT[] DEFAULT '{}',
  
  -- Status & Visibility
  -- Note: status column will be added via ALTER TABLE for existing tables
  -- For new tables, we add it here, but ALTER TABLE below ensures it exists for existing tables too
  is_public BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  
  -- Statistics
  views INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  bookmarks INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  downloads INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  
  -- SEO
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[],
  
  -- Timestamps
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure required columns exist (for existing tables)
-- Add status column first (MUST be added before any constraints/indexes/policies that use it)
ALTER TABLE stories ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';

ALTER TABLE stories ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS published_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS categories TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS excerpt TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS word_count INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS reading_time INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'en';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS ai_model TEXT DEFAULT 'gpt-4o-mini';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS seo_title TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS seo_description TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS seo_keywords TEXT[];
ALTER TABLE stories ADD COLUMN IF NOT EXISTS shares INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS downloads INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS comments_count INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS bookmarks INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_tropes TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_tone TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_characters TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_setting TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_orientation TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_pace TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_spiciness TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_custom_input TEXT;

-- Add constraint for status if it doesn't exist (only if column exists)
DO $$ 
BEGIN
  -- First check if status column exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
    -- Then check if constraint doesn't exist
    IF NOT EXISTS (
      SELECT 1 FROM pg_constraint 
      WHERE conname = 'stories_status_check'
    ) THEN
      ALTER TABLE stories ADD CONSTRAINT stories_status_check 
      CHECK (status IN ('draft', 'published', 'archived'));
    END IF;
  END IF;
END $$;

-- Indexes for better performance
-- Only create indexes if the required columns exist
CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories(user_id);

DO $$ 
BEGIN
  -- Check if status column exists before creating indexes that use it
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_stories_status ON stories(status) WHERE is_deleted = false;
    CREATE INDEX IF NOT EXISTS idx_stories_published ON stories(published_at DESC) WHERE status = 'published' AND is_deleted = false;
  END IF;
  
  -- Check if tags column exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'tags'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_stories_tags ON stories USING GIN(tags);
  END IF;
  
  -- Check if categories column exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'categories'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_stories_categories ON stories USING GIN(categories);
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_stories_slug ON stories(slug);
CREATE INDEX IF NOT EXISTS idx_stories_is_featured ON stories(is_featured) WHERE is_featured = true AND is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_stories_search ON stories USING GIN(to_tsvector('english', title || ' ' || COALESCE(content, '')));

-- Stories RLS Policies
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;

-- Create RLS policies only if status column exists
DO $$ 
BEGIN
  -- Check if status column exists before creating policies that use it
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
    DROP POLICY IF EXISTS "Public published stories are viewable by everyone" ON stories;
    CREATE POLICY "Public published stories are viewable by everyone"
    ON stories FOR SELECT
    USING (status = 'published' AND is_public = true AND is_deleted = false);
  ELSE
    -- Fallback policy if status column doesn't exist yet
    DROP POLICY IF EXISTS "Public published stories are viewable by everyone" ON stories;
    CREATE POLICY "Public published stories are viewable by everyone"
    ON stories FOR SELECT
    USING (is_public = true AND is_deleted = false);
  END IF;
END $$;

DROP POLICY IF EXISTS "Users can view their own stories" ON stories;
CREATE POLICY "Users can view their own stories"
ON stories FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create stories" ON stories;
CREATE POLICY "Users can create stories"
ON stories FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own stories" ON stories;
CREATE POLICY "Users can update their own stories"
ON stories FOR UPDATE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own stories" ON stories;
CREATE POLICY "Users can delete their own stories"
ON stories FOR DELETE
USING (auth.uid() = user_id);

-- Trigger for stories updated_at
CREATE TRIGGER update_stories_updated_at
  BEFORE UPDATE ON stories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 3: CATEGORIES
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (char_length(name) <= 50),
  slug TEXT NOT NULL UNIQUE,
  description TEXT CHECK (char_length(description) <= 200),
  
  -- Type
  type TEXT NOT NULL CHECK (type IN ('story', 'blog')),
  
  -- Hierarchy
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  
  -- Statistics
  post_count INTEGER DEFAULT 0,
  total_views INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_categories_type ON categories(type);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_active ON categories(is_active) WHERE is_active = true;

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Categories are viewable by everyone" ON categories;
CREATE POLICY "Categories are viewable by everyone"
ON categories FOR SELECT
USING (is_active = true);

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 4: TAGS
-- =====================================================
CREATE TABLE IF NOT EXISTS tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (char_length(name) <= 30),
  slug TEXT NOT NULL UNIQUE,
  
  -- Type
  type TEXT NOT NULL CHECK (type IN ('story', 'blog')),
  
  -- Statistics
  usage_count INTEGER DEFAULT 0,
  total_views INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tags_type ON tags(type);
CREATE INDEX idx_tags_slug ON tags(slug);
CREATE INDEX idx_tags_usage_count ON tags(usage_count DESC);
CREATE INDEX idx_tags_name_search ON tags USING gin(name gin_trgm_ops);

ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Tags are viewable by everyone" ON tags;
CREATE POLICY "Tags are viewable by everyone"
ON tags FOR SELECT
USING (is_active = true);

CREATE TRIGGER update_tags_updated_at
  BEFORE UPDATE ON tags
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 5: BLOG POSTS
-- =====================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Content
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT CHECK (char_length(excerpt) <= 500),
  
  -- Author
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Organization
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  
  -- Media
  cover_image TEXT,
  feature_image TEXT,
  
  -- Status
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
  is_featured BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  
  -- Metadata
  word_count INTEGER DEFAULT 0,
  reading_time INTEGER DEFAULT 0,
  
  -- SEO
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[],
  
  -- Statistics
  views INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  
  -- Timestamps
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_blog_posts_author ON blog_posts(author_id);
CREATE INDEX idx_blog_posts_status ON blog_posts(status, published_at DESC);
CREATE INDEX idx_blog_posts_category ON blog_posts(category);
CREATE INDEX idx_blog_posts_tags ON blog_posts USING GIN(tags);
CREATE INDEX idx_blog_posts_featured ON blog_posts(is_featured) WHERE is_featured = true;
CREATE INDEX idx_blog_posts_feature_image ON blog_posts(feature_image) WHERE feature_image IS NOT NULL;
CREATE INDEX idx_blog_posts_search ON blog_posts USING GIN(to_tsvector('english', title || ' ' || COALESCE(excerpt, '')));

-- Ensure feature_image column exists (for existing tables)
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS feature_image TEXT;

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published blog posts are viewable by everyone" ON blog_posts;
CREATE POLICY "Published blog posts are viewable by everyone"
ON blog_posts FOR SELECT
USING (status = 'published' AND is_deleted = false);

DROP POLICY IF EXISTS "Authors can manage their blog posts" ON blog_posts;
CREATE POLICY "Authors can manage their blog posts"
ON blog_posts FOR ALL
USING (auth.uid() = author_id);

CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 6: COMMENTS
-- =====================================================
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Relations
  story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  blog_post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  
  -- Content
  content TEXT NOT NULL CHECK (char_length(content) >= 1 AND char_length(content) <= 2000),
  
  -- Status
  is_edited BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  
  -- Statistics
  likes INTEGER DEFAULT 0,
  
  -- Timestamps
  edited_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraint: comment must belong to either story or blog post, not both
  CONSTRAINT check_comment_parent CHECK (
    (story_id IS NOT NULL AND blog_post_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NOT NULL)
  )
);

CREATE INDEX idx_comments_story ON comments(story_id, created_at DESC);
CREATE INDEX idx_comments_blog_post ON comments(blog_post_id, created_at DESC);
CREATE INDEX idx_comments_user ON comments(user_id);
CREATE INDEX idx_comments_parent ON comments(parent_id);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Comments are viewable by everyone" ON comments;
CREATE POLICY "Comments are viewable by everyone"
ON comments FOR SELECT
USING (is_deleted = false);

DROP POLICY IF EXISTS "Authenticated users can create comments" ON comments;
CREATE POLICY "Authenticated users can create comments"
ON comments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own comments" ON comments;
CREATE POLICY "Users can update their own comments"
ON comments FOR UPDATE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own comments" ON comments;
CREATE POLICY "Users can delete their own comments"
ON comments FOR DELETE
USING (auth.uid() = user_id);

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 7: BOOKMARKS
-- =====================================================
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  blog_post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  
  -- Organization
  folder TEXT DEFAULT 'default',
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraint: bookmark must be for either story or blog post
  CONSTRAINT check_bookmark_target CHECK (
    (story_id IS NOT NULL AND blog_post_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NOT NULL)
  ),
  
  -- Unique constraint: user can't bookmark same item twice
  CONSTRAINT unique_user_story_bookmark UNIQUE (user_id, story_id),
  CONSTRAINT unique_user_blog_bookmark UNIQUE (user_id, blog_post_id)
);

CREATE INDEX idx_bookmarks_user ON bookmarks(user_id, created_at DESC);
CREATE INDEX idx_bookmarks_story ON bookmarks(story_id);
CREATE INDEX idx_bookmarks_blog_post ON bookmarks(blog_post_id);
CREATE INDEX idx_bookmarks_folder ON bookmarks(user_id, folder);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own bookmarks" ON bookmarks;
CREATE POLICY "Users can view their own bookmarks"
ON bookmarks FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create bookmarks" ON bookmarks;
CREATE POLICY "Users can create bookmarks"
ON bookmarks FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON bookmarks;
CREATE POLICY "Users can delete their own bookmarks"
ON bookmarks FOR DELETE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own bookmarks" ON bookmarks;
CREATE POLICY "Users can update their own bookmarks"
ON bookmarks FOR UPDATE
USING (auth.uid() = user_id);

-- =====================================================
-- TABLE 8: LIKES
-- =====================================================
CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  blog_post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraint: like must be for one type of content
  CONSTRAINT check_like_target CHECK (
    (story_id IS NOT NULL AND blog_post_id IS NULL AND comment_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NOT NULL AND comment_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NULL AND comment_id IS NOT NULL)
  ),
  
  -- Unique constraints
  CONSTRAINT unique_user_story_like UNIQUE (user_id, story_id),
  CONSTRAINT unique_user_blog_like UNIQUE (user_id, blog_post_id),
  CONSTRAINT unique_user_comment_like UNIQUE (user_id, comment_id)
);

CREATE INDEX idx_likes_user ON likes(user_id);
CREATE INDEX idx_likes_story ON likes(story_id);
CREATE INDEX idx_likes_blog_post ON likes(blog_post_id);
CREATE INDEX idx_likes_comment ON likes(comment_id);

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view all likes" ON likes;
CREATE POLICY "Users can view all likes"
ON likes FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Authenticated users can create likes" ON likes;
CREATE POLICY "Authenticated users can create likes"
ON likes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own likes" ON likes;
CREATE POLICY "Users can delete their own likes"
ON likes FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- TABLE 9: FOLLOWS
-- =====================================================
CREATE TABLE IF NOT EXISTS follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraint: can't follow yourself
  CONSTRAINT check_not_self_follow CHECK (follower_id != following_id),
  
  -- Unique constraint: can't follow same user twice
  CONSTRAINT unique_follow UNIQUE (follower_id, following_id)
);

CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);

ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view all follows" ON follows;
CREATE POLICY "Users can view all follows"
ON follows FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Authenticated users can create follows" ON follows;
CREATE POLICY "Authenticated users can create follows"
ON follows FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "Users can delete their own follows" ON follows;
CREATE POLICY "Users can delete their own follows"
ON follows FOR DELETE
USING (auth.uid() = follower_id);

-- =====================================================
-- TABLE 10: TRANSACTIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Transaction Details
  type TEXT NOT NULL CHECK (type IN ('credit_purchase', 'subscription', 'refund', 'bonus', 'story_generation')),
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT DEFAULT 'USD' CHECK (char_length(currency) = 3),
  credits INTEGER NOT NULL, -- Credits added/deducted
  
  -- Payment Details
  payment_method TEXT CHECK (payment_method IN ('stripe', 'paypal', 'razorpay', 'free', 'admin')),
  payment_id TEXT,
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled', 'refunded')),
  
  -- Description & Metadata
  description TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transactions_user ON transactions(user_id, created_at DESC);
CREATE INDEX idx_transactions_payment_id ON transactions(payment_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_type ON transactions(type);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own transactions" ON transactions;
CREATE POLICY "Users can view their own transactions"
ON transactions FOR SELECT
USING (auth.uid() = user_id);

CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- TABLE 11: CONTACT MESSAGES
-- =====================================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Contact Details
  name TEXT NOT NULL CHECK (char_length(name) >= 2),
  email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  subject TEXT NOT NULL CHECK (char_length(subject) >= 5),
  message TEXT NOT NULL CHECK (char_length(message) >= 10),
  
  -- User reference (if logged in)
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Status
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  admin_notes TEXT,
  
  -- Timestamps
  replied_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_contact_messages_status ON contact_messages(status, created_at DESC);
CREATE INDEX idx_contact_messages_user ON contact_messages(user_id);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can create contact messages" ON contact_messages;
CREATE POLICY "Anyone can create contact messages"
ON contact_messages FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view their own messages" ON contact_messages;
CREATE POLICY "Users can view their own messages"
ON contact_messages FOR SELECT
USING (auth.uid() = user_id OR user_id IS NULL);

-- =====================================================
-- TABLE 12: NOTIFICATIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Notification Details
  type TEXT NOT NULL CHECK (type IN ('like', 'comment', 'follow', 'mention', 'system', 'credit', 'subscription')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Links
  action_url TEXT,
  
  -- Related Content
  related_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  related_story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  related_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  
  -- Timestamps
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_type ON notifications(type);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
CREATE POLICY "Users can view their own notifications"
ON notifications FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
CREATE POLICY "Users can update their own notifications"
ON notifications FOR UPDATE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own notifications" ON notifications;
CREATE POLICY "Users can delete their own notifications"
ON notifications FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- TABLE 13: ADMIN LOGS (Audit Trail)
-- =====================================================
CREATE TABLE IF NOT EXISTS admin_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Action Details
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  
  -- Changes
  changes JSONB DEFAULT '{}',
  
  -- Context
  ip_address INET,
  user_agent TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_admin ON admin_logs(admin_id, created_at DESC);
CREATE INDEX idx_admin_logs_resource ON admin_logs(resource_type, resource_id);
CREATE INDEX idx_admin_logs_action ON admin_logs(action);

ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins can view logs" ON admin_logs;
CREATE POLICY "Only admins can view logs"
ON admin_logs FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM user_profiles WHERE role = 'admin'
  )
);

-- =====================================================
-- FUNCTIONS & TRIGGERS FOR AUTOMATIC UPDATES
-- =====================================================

-- Function to update story stats when likes change
CREATE OR REPLACE FUNCTION update_story_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE stories SET likes = likes + 1 WHERE id = NEW.story_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE stories SET likes = likes - 1 WHERE id = OLD.story_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_story_likes
AFTER INSERT OR DELETE ON likes
FOR EACH ROW
EXECUTE FUNCTION update_story_likes_count();

-- Function to update story bookmarks count
CREATE OR REPLACE FUNCTION update_story_bookmarks_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE stories SET bookmarks = bookmarks + 1 WHERE id = NEW.story_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE stories SET bookmarks = bookmarks - 1 WHERE id = OLD.story_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_story_bookmarks
AFTER INSERT OR DELETE ON bookmarks
FOR EACH ROW
EXECUTE FUNCTION update_story_bookmarks_count();

-- Function to update comments count
CREATE OR REPLACE FUNCTION update_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.story_id IS NOT NULL THEN
      UPDATE stories SET comments_count = comments_count + 1 WHERE id = NEW.story_id;
    ELSIF NEW.blog_post_id IS NOT NULL THEN
      UPDATE blog_posts SET comments_count = comments_count + 1 WHERE id = NEW.blog_post_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.story_id IS NOT NULL THEN
      UPDATE stories SET comments_count = comments_count - 1 WHERE id = OLD.story_id;
    ELSIF OLD.blog_post_id IS NOT NULL THEN
      UPDATE blog_posts SET comments_count = comments_count - 1 WHERE id = OLD.blog_post_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_comments_count
AFTER INSERT OR DELETE ON comments
FOR EACH ROW
EXECUTE FUNCTION update_comments_count();

-- Function to automatically calculate word count and reading time
CREATE OR REPLACE FUNCTION calculate_story_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate word count
  NEW.word_count := array_length(regexp_split_to_array(trim(NEW.content), '\s+'), 1);
  
  -- Calculate reading time (average 200 words per minute)
  NEW.reading_time := GREATEST(1, CEIL(NEW.word_count / 200.0));
  
  -- Generate slug if not provided
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := lower(regexp_replace(NEW.title, '[^a-zA-Z0-9\s]', '', 'g'));
    NEW.slug := regexp_replace(NEW.slug, '\s+', '-', 'g');
    NEW.slug := substring(NEW.slug, 1, 100) || '-' || substring(gen_random_uuid()::text, 1, 8);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_story_metadata
BEFORE INSERT OR UPDATE OF content, title ON stories
FOR EACH ROW
EXECUTE FUNCTION calculate_story_metadata();

-- Function to automatically calculate blog post metadata
CREATE OR REPLACE FUNCTION calculate_blog_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate word count
  NEW.word_count := array_length(regexp_split_to_array(trim(NEW.content), '\s+'), 1);
  
  -- Calculate reading time
  NEW.reading_time := GREATEST(1, CEIL(NEW.word_count / 200.0));
  
  -- Generate slug if not provided
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := lower(regexp_replace(NEW.title, '[^a-zA-Z0-9\s]', '', 'g'));
    NEW.slug := regexp_replace(NEW.slug, '\s+', '-', 'g');
    NEW.slug := substring(NEW.slug, 1, 100) || '-' || substring(gen_random_uuid()::text, 1, 8);
  END IF;
  
  -- Set published_at when status changes to published
  IF NEW.status = 'published' AND OLD.status != 'published' THEN
    NEW.published_at := NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_blog_metadata
BEFORE INSERT OR UPDATE OF content, title, status ON blog_posts
FOR EACH ROW
EXECUTE FUNCTION calculate_blog_metadata();

-- Function to create notification when someone likes your content
CREATE OR REPLACE FUNCTION create_like_notification()
RETURNS TRIGGER AS $$
DECLARE
  content_owner_id UUID;
  notification_title TEXT;
  notification_message TEXT;
BEGIN
  -- Get the owner of the liked content
  IF NEW.story_id IS NOT NULL THEN
    SELECT user_id INTO content_owner_id FROM stories WHERE id = NEW.story_id;
    SELECT title INTO notification_title FROM stories WHERE id = NEW.story_id;
    notification_message := 'liked your story: ' || notification_title;
  ELSIF NEW.blog_post_id IS NOT NULL THEN
    SELECT author_id INTO content_owner_id FROM blog_posts WHERE id = NEW.blog_post_id;
    SELECT title INTO notification_title FROM blog_posts WHERE id = NEW.blog_post_id;
    notification_message := 'liked your blog post: ' || notification_title;
  ELSIF NEW.comment_id IS NOT NULL THEN
    SELECT user_id INTO content_owner_id FROM comments WHERE id = NEW.comment_id;
    notification_message := 'liked your comment';
  END IF;
  
  -- Don't notify if user liked their own content
  IF content_owner_id IS NOT NULL AND content_owner_id != NEW.user_id THEN
    INSERT INTO notifications (
      user_id, type, title, message, related_user_id, related_story_id, related_comment_id
    ) VALUES (
      content_owner_id,
      'like',
      'New Like',
      notification_message,
      NEW.user_id,
      NEW.story_id,
      NEW.comment_id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_like_notification
AFTER INSERT ON likes
FOR EACH ROW
EXECUTE FUNCTION create_like_notification();

-- Function to create notification for new comments
CREATE OR REPLACE FUNCTION create_comment_notification()
RETURNS TRIGGER AS $$
DECLARE
  content_owner_id UUID;
  content_title TEXT;
BEGIN
  -- Get the owner of the commented content
  IF NEW.story_id IS NOT NULL THEN
    SELECT user_id, title INTO content_owner_id, content_title FROM stories WHERE id = NEW.story_id;
  ELSIF NEW.blog_post_id IS NOT NULL THEN
    SELECT author_id, title INTO content_owner_id, content_title FROM blog_posts WHERE id = NEW.blog_post_id;
  END IF;
  
  -- Don't notify if user commented on their own content
  IF content_owner_id IS NOT NULL AND content_owner_id != NEW.user_id THEN
    INSERT INTO notifications (
      user_id, type, title, message, related_user_id, related_story_id, related_comment_id
    ) VALUES (
      content_owner_id,
      'comment',
      'New Comment',
      'commented on: ' || content_title,
      NEW.user_id,
      NEW.story_id,
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_comment_notification
AFTER INSERT ON comments
FOR EACH ROW
EXECUTE FUNCTION create_comment_notification();

-- Function to create notification for new followers
CREATE OR REPLACE FUNCTION create_follow_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notifications (
    user_id, type, title, message, related_user_id
  ) VALUES (
    NEW.following_id,
    'follow',
    'New Follower',
    'started following you',
    NEW.follower_id
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_create_follow_notification
AFTER INSERT ON follows
FOR EACH ROW
EXECUTE FUNCTION create_follow_notification();

-- =====================================================
-- HELPER FUNCTIONS FOR QUERIES
-- =====================================================

-- Function to get user's follower count
CREATE OR REPLACE FUNCTION get_follower_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM follows WHERE following_id = p_user_id);
END;
$$ LANGUAGE plpgsql;

-- Function to get user's following count
CREATE OR REPLACE FUNCTION get_following_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM follows WHERE follower_id = p_user_id);
END;
$$ LANGUAGE plpgsql;

-- Function to check if user has liked content
CREATE OR REPLACE FUNCTION has_user_liked(
  p_user_id UUID,
  p_story_id UUID DEFAULT NULL,
  p_blog_post_id UUID DEFAULT NULL,
  p_comment_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM likes
    WHERE user_id = p_user_id
    AND (
      (story_id = p_story_id AND p_story_id IS NOT NULL) OR
      (blog_post_id = p_blog_post_id AND p_blog_post_id IS NOT NULL) OR
      (comment_id = p_comment_id AND p_comment_id IS NOT NULL)
    )
  );
END;
$$ LANGUAGE plpgsql;

-- Function to check if user has bookmarked content
CREATE OR REPLACE FUNCTION has_user_bookmarked(
  p_user_id UUID,
  p_story_id UUID DEFAULT NULL,
  p_blog_post_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM bookmarks
    WHERE user_id = p_user_id
    AND (
      (story_id = p_story_id AND p_story_id IS NOT NULL) OR
      (blog_post_id = p_blog_post_id AND p_blog_post_id IS NOT NULL)
    )
  );
END;
$$ LANGUAGE plpgsql;

-- Function to deduct credits from user
CREATE OR REPLACE FUNCTION deduct_user_credits(
  p_user_id UUID,
  p_credits INTEGER,
  p_description TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  current_credits INTEGER;
BEGIN
  -- Get current credits
  SELECT credits INTO current_credits FROM user_profiles WHERE id = p_user_id;
  
  -- Check if user has enough credits
  IF current_credits < p_credits THEN
    RETURN FALSE;
  END IF;
  
  -- Deduct credits
  UPDATE user_profiles
  SET credits = credits - p_credits
  WHERE id = p_user_id;
  
  -- Create transaction record
  INSERT INTO transactions (
    user_id, type, amount, currency, credits,
    payment_method, status, description
  ) VALUES (
    p_user_id, 'story_generation', 0, 'USD', -p_credits,
    'free', 'completed', p_description
  );
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Function to add credits to user
CREATE OR REPLACE FUNCTION add_user_credits(
  p_user_id UUID,
  p_credits INTEGER,
  p_description TEXT
)
RETURNS VOID AS $$
BEGIN
  -- Add credits
  UPDATE user_profiles
  SET credits = credits + p_credits
  WHERE id = p_user_id;
  
  -- Create transaction record
  INSERT INTO transactions (
    user_id, type, amount, currency, credits,
    payment_method, status, description
  ) VALUES (
    p_user_id, 'bonus', 0, 'USD', p_credits,
    'admin', 'completed', p_description
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for popular stories (only create if status column exists)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
    CREATE OR REPLACE VIEW popular_stories AS
    SELECT 
      s.*,
      u.username as author_username,
      u.full_name as author_name,
      u.avatar_url as author_avatar,
      (s.views * 0.4 + s.likes * 2 + s.bookmarks * 3 + s.comments_count * 1.5) as popularity_score
    FROM stories s
    JOIN user_profiles u ON s.user_id = u.id
    WHERE s.status = 'published'
      AND s.is_public = true
      AND s.is_deleted = false
    ORDER BY popularity_score DESC;
  END IF;
END $$;

-- View for trending stories (last 7 days) - only create if status column exists
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
    CREATE OR REPLACE VIEW trending_stories AS
    SELECT 
      s.*,
      u.username as author_username,
      u.full_name as author_name,
      u.avatar_url as author_avatar,
      (s.views * 0.4 + s.likes * 2 + s.bookmarks * 3 + s.comments_count * 1.5) as popularity_score
    FROM stories s
    JOIN user_profiles u ON s.user_id = u.id
    WHERE s.status = 'published'
      AND s.is_public = true
      AND s.is_deleted = false
      AND s.published_at > NOW() - INTERVAL '7 days'
    ORDER BY popularity_score DESC;
  END IF;
END $$;

-- View for user statistics
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
  u.id,
  u.username,
  u.full_name,
  u.credits,
  u.subscription_plan,
  COUNT(DISTINCT s.id) as total_stories,
  COALESCE(SUM(s.views), 0) as total_views,
  COALESCE(SUM(s.likes), 0) as total_likes,
  COALESCE(SUM(s.bookmarks), 0) as total_bookmarks,
  get_follower_count(u.id) as followers,
  get_following_count(u.id) as following
FROM user_profiles u
LEFT JOIN stories s ON u.id = s.user_id AND s.is_deleted = false
GROUP BY u.id, u.username, u.full_name, u.credits, u.subscription_plan;

-- =====================================================
-- INITIAL DATA (Optional Categories)
-- =====================================================

-- Insert default story categories
INSERT INTO categories (name, slug, description, type, sort_order) VALUES
('Romance', 'romance', 'Love stories and romantic adventures', 'story', 1),
('Fantasy', 'fantasy', 'Magical worlds and fantastical creatures', 'story', 2),
('Sci-Fi', 'sci-fi', 'Science fiction and futuristic tales', 'story', 3),
('Mystery', 'mystery', 'Suspense and detective stories', 'story', 4),
('Horror', 'horror', 'Scary and thrilling stories', 'story', 5),
('Adventure', 'adventure', 'Action-packed adventures', 'story', 6),
('Drama', 'drama', 'Emotional and dramatic narratives', 'story', 7),
('Comedy', 'comedy', 'Funny and light-hearted stories', 'story', 8)
ON CONFLICT (name) DO NOTHING;

-- Insert default blog categories
INSERT INTO categories (name, slug, description, type, sort_order) VALUES
('Writing Tips', 'writing-tips', 'Tips and tricks for better writing', 'blog', 1),
('AI & Technology', 'ai-technology', 'AI and technology in creative writing', 'blog', 2),
('Story Inspiration', 'story-inspiration', 'Ideas and inspiration for your stories', 'blog', 3),
('Author Interviews', 'author-interviews', 'Interviews with popular authors', 'blog', 4),
('Community News', 'community-news', 'Updates and news from our community', 'blog', 5)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- TABLE 14: FRONTEND CONTENT (CMS)
-- =====================================================
CREATE TABLE IF NOT EXISTS frontend_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  section TEXT UNIQUE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on section for faster lookups
CREATE INDEX IF NOT EXISTS idx_frontend_content_section ON frontend_content(section);

-- Enable Row Level Security
ALTER TABLE frontend_content ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (for frontend to fetch content)
DROP POLICY IF EXISTS "Public content is viewable by everyone" ON frontend_content;
CREATE POLICY "Public content is viewable by everyone"
ON frontend_content FOR SELECT
USING (true);

-- Policy: Only admins can insert/update (will be handled by API with admin check)
DROP POLICY IF EXISTS "Admins can manage content" ON frontend_content;
CREATE POLICY "Admins can manage content"
ON frontend_content FOR ALL
USING (true); -- API will handle admin authentication

-- Function to update updated_at timestamp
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

-- =====================================================
-- SETUP COMPLETE!
-- =====================================================
-- Database Tables Created: 14
-- 1. user_profiles
-- 2. stories
-- 3. categories
-- 4. tags
-- 5. blog_posts (with cover_image & feature_image)
-- 6. comments
-- 7. bookmarks
-- 8. likes
-- 9. follows
-- 10. transactions
-- 11. contact_messages
-- 12. notifications
-- 13. admin_logs
-- 14. frontend_content (CMS)
--
-- Features Included:
-- ✅ Row Level Security (RLS) on all tables
-- ✅ Automatic triggers for stats updates
-- ✅ Notification system
-- ✅ Credit management functions
-- ✅ Search optimization with indexes
-- ✅ Audit logging for admin actions
-- ✅ Helper functions and views
-- ✅ Default categories
-- ✅ Frontend Content Management System (CMS)
-- ✅ Blog posts with cover & feature images
--
-- Next Steps:
-- 1. Configure Supabase environment variables
-- 2. Test authentication flow
-- 3. Implement API endpoints
-- 4. Set up Storage bucket for blog images (see BLOG_IMAGE_UPLOAD_SETUP.md)
-- 5. Set up real-time subscriptions (optional)
-- =====================================================

