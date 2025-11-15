-- =====================================================
-- DATABASE MIGRATION & REPAIR SCRIPT
-- Story AI Finder Hub - Safe Column Addition
-- =====================================================
-- This script safely adds all missing columns to existing tables
-- ✅ Idempotent (safe to run multiple times)
-- ✅ Non-destructive (no data loss)
-- ✅ Handles existing tables gracefully
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =====================================================
-- TABLE 1: USER_PROFILES
-- =====================================================

-- Add missing columns to user_profiles
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS favorite_genres TEXT[] DEFAULT '{}';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS default_spiciness INTEGER DEFAULT 3;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS default_pace TEXT DEFAULT 'Medium Story (1000-2000 words)';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS stories_generated INTEGER DEFAULT 0;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS total_views INTEGER DEFAULT 0;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS total_likes INTEGER DEFAULT 0;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_email_verified BOOLEAN DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add CHECK constraints for user_profiles
DO $$ 
BEGIN
  -- Role constraint
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_profiles_role_check'
  ) THEN
    ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_role_check 
    CHECK (role IN ('user', 'admin', 'moderator'));
  END IF;
  
  -- Subscription plan constraint
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_profiles_subscription_plan_check'
  ) THEN
    ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_subscription_plan_check 
    CHECK (subscription_plan IN ('free', 'premium', 'vip'));
  END IF;
  
  -- Credits constraint
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_profiles_credits_check'
  ) THEN
    ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_credits_check 
    CHECK (credits >= 0);
  END IF;
  
  -- Default spiciness constraint
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_profiles_default_spiciness_check'
  ) THEN
    ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_default_spiciness_check 
    CHECK (default_spiciness >= 1 AND default_spiciness <= 5);
  END IF;
END $$;

-- =====================================================
-- TABLE 2: STORIES
-- =====================================================

-- Add missing columns to stories
ALTER TABLE stories ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS excerpt TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_tropes TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_tone TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_characters TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_setting TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_orientation TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_pace TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_spiciness TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS prompt_custom_input TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS word_count INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS reading_time INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'en';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS ai_model TEXT DEFAULT 'gpt-4o-mini';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS categories TEXT[] DEFAULT '{}';
ALTER TABLE stories ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS bookmarks INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS shares INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS downloads INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS comments_count INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS seo_title TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS seo_description TEXT;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS seo_keywords TEXT[];
ALTER TABLE stories ADD COLUMN IF NOT EXISTS published_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE stories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add CHECK constraint for status
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'stories_status_check'
  ) THEN
    ALTER TABLE stories ADD CONSTRAINT stories_status_check 
    CHECK (status IN ('draft', 'published', 'archived'));
  END IF;
END $$;

-- =====================================================
-- TABLE 3: BLOG_POSTS
-- =====================================================

-- Add missing columns to blog_posts
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft';
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS feature_image TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS word_count INTEGER DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS reading_time INTEGER DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS seo_title TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS seo_description TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS seo_keywords TEXT[];
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS comments_count INTEGER DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS shares INTEGER DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add CHECK constraint for status
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'blog_posts_status_check'
  ) THEN
    ALTER TABLE blog_posts ADD CONSTRAINT blog_posts_status_check 
    CHECK (status IN ('draft', 'published', 'scheduled'));
  END IF;
END $$;

-- Migrate old 'published' boolean to 'status' if needed
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'blog_posts' AND column_name = 'published'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'blog_posts' AND column_name = 'status'
  ) THEN
    UPDATE blog_posts 
    SET status = CASE 
      WHEN published = true THEN 'published' 
      ELSE 'draft' 
    END
    WHERE status = 'draft' AND published IS NOT NULL;
  END IF;
END $$;

-- =====================================================
-- TABLE 4: COMMENTS
-- =====================================================

-- Add missing columns to comments
ALTER TABLE comments ADD COLUMN IF NOT EXISTS blog_post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES comments(id) ON DELETE CASCADE;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS is_edited BOOLEAN DEFAULT false;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS edited_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add constraint for comment parent
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_comment_parent'
  ) THEN
    ALTER TABLE comments ADD CONSTRAINT check_comment_parent CHECK (
      (story_id IS NOT NULL AND blog_post_id IS NULL) OR
      (story_id IS NULL AND blog_post_id IS NOT NULL)
    );
  END IF;
END $$;

-- =====================================================
-- TABLE 5: BOOKMARKS (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  blog_post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  folder TEXT DEFAULT 'default',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT check_bookmark_target CHECK (
    (story_id IS NOT NULL AND blog_post_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NOT NULL)
  ),
  CONSTRAINT unique_user_story_bookmark UNIQUE (user_id, story_id),
  CONSTRAINT unique_user_blog_bookmark UNIQUE (user_id, blog_post_id)
);

-- =====================================================
-- TABLE 6: LIKES (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  blog_post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT check_like_target CHECK (
    (story_id IS NOT NULL AND blog_post_id IS NULL AND comment_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NOT NULL AND comment_id IS NULL) OR
    (story_id IS NULL AND blog_post_id IS NULL AND comment_id IS NOT NULL)
  ),
  CONSTRAINT unique_user_story_like UNIQUE (user_id, story_id),
  CONSTRAINT unique_user_blog_like UNIQUE (user_id, blog_post_id),
  CONSTRAINT unique_user_comment_like UNIQUE (user_id, comment_id)
);

-- =====================================================
-- TABLE 7: CATEGORIES (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (char_length(name) <= 50),
  slug TEXT NOT NULL UNIQUE,
  description TEXT CHECK (char_length(description) <= 200),
  type TEXT NOT NULL CHECK (type IN ('story', 'blog')),
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  post_count INTEGER DEFAULT 0,
  total_views INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE 8: TAGS (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (char_length(name) <= 30),
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('story', 'blog')),
  usage_count INTEGER DEFAULT 0,
  total_views INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE 9: TRANSACTIONS
-- =====================================================

-- Add missing columns to transactions
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'credit_purchase';
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS credits INTEGER DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS processed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add CHECK constraints for transactions
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'transactions_type_check'
  ) THEN
    ALTER TABLE transactions ADD CONSTRAINT transactions_type_check 
    CHECK (type IN ('credit_purchase', 'subscription', 'refund', 'bonus', 'story_generation'));
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'transactions_status_check'
  ) THEN
    ALTER TABLE transactions ADD CONSTRAINT transactions_status_check 
    CHECK (status IN ('pending', 'completed', 'failed', 'cancelled', 'refunded'));
  END IF;
END $$;

-- =====================================================
-- TABLE 10: CONTACT_MESSAGES (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) >= 2),
  email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  subject TEXT NOT NULL CHECK (char_length(subject) >= 5),
  message TEXT NOT NULL CHECK (char_length(message) >= 10),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  admin_notes TEXT,
  replied_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE 11: NOTIFICATIONS (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('like', 'comment', 'follow', 'mention', 'system', 'credit', 'subscription')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT,
  related_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  related_story_id UUID REFERENCES stories(id) ON DELETE CASCADE,
  related_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE 12: FOLLOWS (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS follows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  follower_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT check_not_self_follow CHECK (follower_id != following_id),
  CONSTRAINT unique_follow UNIQUE (follower_id, following_id)
);

-- =====================================================
-- TABLE 13: ADMIN_LOGS (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS admin_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  changes JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TABLE 14: FRONTEND_CONTENT (Create if doesn't exist)
-- =====================================================

CREATE TABLE IF NOT EXISTS frontend_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  section TEXT UNIQUE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- FIX RLS POLICIES (Safe - only update if columns exist)
-- =====================================================

-- Fix user_profiles policies
DO $$ 
BEGIN
  -- Update policy to be public readable
  DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON user_profiles;
  CREATE POLICY "Public profiles are viewable by everyone"
  ON user_profiles FOR SELECT
  USING (true);
  
  -- Update policy for users to update their own profile
  DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
  CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);
END $$;

-- Fix stories policies (check if status column exists)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
    DROP POLICY IF EXISTS "Public published stories are viewable by everyone" ON stories;
    CREATE POLICY "Public published stories are viewable by everyone"
    ON stories FOR SELECT
    USING (status = 'published' AND is_public = true AND is_deleted = false);
  ELSE
    DROP POLICY IF EXISTS "Public published stories are viewable by everyone" ON stories;
    CREATE POLICY "Public published stories are viewable by everyone"
    ON stories FOR SELECT
    USING (is_public = true);
  END IF;
END $$;

-- Fix blog_posts policies (check if status column exists)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'blog_posts' AND column_name = 'status'
  ) THEN
    DROP POLICY IF EXISTS "Published blog posts are viewable by everyone" ON blog_posts;
    CREATE POLICY "Published blog posts are viewable by everyone"
    ON blog_posts FOR SELECT
    USING (status = 'published' AND is_deleted = false);
  ELSE
    DROP POLICY IF EXISTS "Published blog posts are viewable by everyone" ON blog_posts;
    CREATE POLICY "Published blog posts are viewable by everyone"
    ON blog_posts FOR SELECT
    USING (COALESCE(is_deleted, false) = false);
  END IF;
END $$;

-- =====================================================
-- CREATE/UPDATE TRIGGERS FOR updated_at
-- =====================================================

-- Function for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at columns
DO $$ 
BEGIN
  -- user_profiles
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'user_profiles' AND column_name = 'updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
    CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  -- stories
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS update_stories_updated_at ON stories;
    CREATE TRIGGER update_stories_updated_at
    BEFORE UPDATE ON stories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  -- blog_posts
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'blog_posts' AND column_name = 'updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS update_blog_posts_updated_at ON blog_posts;
    CREATE TRIGGER update_blog_posts_updated_at
    BEFORE UPDATE ON blog_posts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  -- comments
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'comments' AND column_name = 'updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS update_comments_updated_at ON comments;
    CREATE TRIGGER update_comments_updated_at
    BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  -- transactions
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'transactions' AND column_name = 'updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;
    CREATE TRIGGER update_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  
  -- frontend_content
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'frontend_content' AND column_name = 'updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS update_frontend_content_timestamp ON frontend_content;
    CREATE TRIGGER update_frontend_content_timestamp
    BEFORE UPDATE ON frontend_content
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- =====================================================
-- CREATE INDEXES (Safe - IF NOT EXISTS)
-- =====================================================

-- Stories indexes
CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories(user_id);
CREATE INDEX IF NOT EXISTS idx_stories_slug ON stories(slug) WHERE slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_stories_is_featured ON stories(is_featured) WHERE is_featured = true;

-- Blog posts indexes
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_author ON blog_posts(author_id) WHERE author_id IS NOT NULL;

-- Comments indexes
CREATE INDEX IF NOT EXISTS idx_comments_story ON comments(story_id) WHERE story_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_comments_blog_post ON comments(blog_post_id) WHERE blog_post_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_comments_user ON comments(user_id);

-- Bookmarks indexes
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookmarks_story ON bookmarks(story_id) WHERE story_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_bookmarks_blog_post ON bookmarks(blog_post_id) WHERE blog_post_id IS NOT NULL;

-- Likes indexes
CREATE INDEX IF NOT EXISTS idx_likes_user ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_story ON likes(story_id) WHERE story_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_likes_blog_post ON likes(blog_post_id) WHERE blog_post_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_likes_comment ON likes(comment_id) WHERE comment_id IS NOT NULL;

-- Categories indexes
CREATE INDEX IF NOT EXISTS idx_categories_type ON categories(type);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active) WHERE is_active = true;

-- Tags indexes
CREATE INDEX IF NOT EXISTS idx_tags_type ON tags(type);
CREATE INDEX IF NOT EXISTS idx_tags_slug ON tags(slug);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- Follows indexes
CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);

-- Transactions indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);

-- Contact messages indexes
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status, created_at DESC);

-- Admin logs indexes
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin ON admin_logs(admin_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_logs_resource ON admin_logs(resource_type, resource_id);

-- Frontend content indexes
CREATE INDEX IF NOT EXISTS idx_frontend_content_section ON frontend_content(section);

-- =====================================================
-- CREATE HELPER FUNCTIONS
-- =====================================================

-- Function to auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, username, credits, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    split_part(NEW.email, '@', 1) || '_' || substr(NEW.id::text, 1, 8),
    10,
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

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

-- Function to automatically calculate story metadata
CREATE OR REPLACE FUNCTION calculate_story_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate word count
  IF NEW.content IS NOT NULL THEN
    NEW.word_count := array_length(regexp_split_to_array(trim(NEW.content), '\s+'), 1);
    -- Calculate reading time (average 200 words per minute)
    NEW.reading_time := GREATEST(1, CEIL(NEW.word_count / 200.0));
  END IF;
  
  -- Generate slug if not provided
  IF (NEW.slug IS NULL OR NEW.slug = '') AND NEW.title IS NOT NULL THEN
    NEW.slug := lower(regexp_replace(NEW.title, '[^a-zA-Z0-9\s]', '', 'g'));
    NEW.slug := regexp_replace(NEW.slug, '\s+', '-', 'g');
    NEW.slug := substring(NEW.slug, 1, 100) || '-' || substring(gen_random_uuid()::text, 1, 8);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to automatically calculate blog post metadata
CREATE OR REPLACE FUNCTION calculate_blog_metadata()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate word count
  IF NEW.content IS NOT NULL THEN
    NEW.word_count := array_length(regexp_split_to_array(trim(NEW.content), '\s+'), 1);
    -- Calculate reading time
    NEW.reading_time := GREATEST(1, CEIL(NEW.word_count / 200.0));
  END IF;
  
  -- Generate slug if not provided
  IF (NEW.slug IS NULL OR NEW.slug = '') AND NEW.title IS NOT NULL THEN
    NEW.slug := lower(regexp_replace(NEW.title, '[^a-zA-Z0-9\s]', '', 'g'));
    NEW.slug := regexp_replace(NEW.slug, '\s+', '-', 'g');
    NEW.slug := substring(NEW.slug, 1, 100) || '-' || substring(gen_random_uuid()::text, 1, 8);
  END IF;
  
  -- Set published_at when status changes to published
  IF NEW.status = 'published' AND (OLD.status IS NULL OR OLD.status != 'published') THEN
    NEW.published_at := NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Helper functions for queries
CREATE OR REPLACE FUNCTION get_follower_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM follows WHERE following_id = p_user_id);
END;
$$ LANGUAGE plpgsql;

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
    notification_message := 'liked your story: ' || COALESCE(notification_title, 'Untitled');
  ELSIF NEW.blog_post_id IS NOT NULL THEN
    SELECT author_id INTO content_owner_id FROM blog_posts WHERE id = NEW.blog_post_id;
    SELECT title INTO notification_title FROM blog_posts WHERE id = NEW.blog_post_id;
    notification_message := 'liked your blog post: ' || COALESCE(notification_title, 'Untitled');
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
      'commented on: ' || COALESCE(content_title, 'your content'),
      NEW.user_id,
      NEW.story_id,
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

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

-- =====================================================
-- CREATE TRIGGERS FOR AUTOMATIC UPDATES
-- =====================================================

-- Trigger to auto-create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to update story likes count
DROP TRIGGER IF EXISTS trigger_update_story_likes ON likes;
CREATE TRIGGER trigger_update_story_likes
AFTER INSERT OR DELETE ON likes
FOR EACH ROW
EXECUTE FUNCTION update_story_likes_count();

-- Trigger to update story bookmarks count
DROP TRIGGER IF EXISTS trigger_update_story_bookmarks ON bookmarks;
CREATE TRIGGER trigger_update_story_bookmarks
AFTER INSERT OR DELETE ON bookmarks
FOR EACH ROW
EXECUTE FUNCTION update_story_bookmarks_count();

-- Trigger to update comments count
DROP TRIGGER IF EXISTS trigger_update_comments_count ON comments;
CREATE TRIGGER trigger_update_comments_count
AFTER INSERT OR DELETE ON comments
FOR EACH ROW
EXECUTE FUNCTION update_comments_count();

-- Trigger to calculate story metadata
DROP TRIGGER IF EXISTS trigger_calculate_story_metadata ON stories;
CREATE TRIGGER trigger_calculate_story_metadata
BEFORE INSERT OR UPDATE OF content, title ON stories
FOR EACH ROW
EXECUTE FUNCTION calculate_story_metadata();

-- Trigger to calculate blog metadata
DROP TRIGGER IF EXISTS trigger_calculate_blog_metadata ON blog_posts;
CREATE TRIGGER trigger_calculate_blog_metadata
BEFORE INSERT OR UPDATE OF content, title, status ON blog_posts
FOR EACH ROW
EXECUTE FUNCTION calculate_blog_metadata();

-- Trigger to create notification when someone likes your content
DROP TRIGGER IF EXISTS trigger_create_like_notification ON likes;
CREATE TRIGGER trigger_create_like_notification
AFTER INSERT ON likes
FOR EACH ROW
EXECUTE FUNCTION create_like_notification();

-- Trigger to create notification for new comments
DROP TRIGGER IF EXISTS trigger_create_comment_notification ON comments;
CREATE TRIGGER trigger_create_comment_notification
AFTER INSERT ON comments
FOR EACH ROW
EXECUTE FUNCTION create_comment_notification();

-- Trigger to create notification for new followers
DROP TRIGGER IF EXISTS trigger_create_follow_notification ON follows;
CREATE TRIGGER trigger_create_follow_notification
AFTER INSERT ON follows
FOR EACH ROW
EXECUTE FUNCTION create_follow_notification();

-- =====================================================
-- CREATE RLS POLICIES FOR ALL TABLES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE frontend_content ENABLE ROW LEVEL SECURITY;

-- Bookmarks policies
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

-- Likes policies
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

-- Categories policies
DROP POLICY IF EXISTS "Categories are viewable by everyone" ON categories;
CREATE POLICY "Categories are viewable by everyone"
ON categories FOR SELECT
USING (is_active = true);

-- Tags policies
DROP POLICY IF EXISTS "Tags are viewable by everyone" ON tags;
CREATE POLICY "Tags are viewable by everyone"
ON tags FOR SELECT
USING (is_active = true);

-- Contact messages policies
DROP POLICY IF EXISTS "Anyone can create contact messages" ON contact_messages;
CREATE POLICY "Anyone can create contact messages"
ON contact_messages FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view their own messages" ON contact_messages;
CREATE POLICY "Users can view their own messages"
ON contact_messages FOR SELECT
USING (auth.uid() = user_id OR user_id IS NULL);

-- Notifications policies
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

-- Follows policies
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

-- Admin logs policies
DROP POLICY IF EXISTS "Only admins can view logs" ON admin_logs;
CREATE POLICY "Only admins can view logs"
ON admin_logs FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM user_profiles WHERE role = 'admin'
  )
);

-- Frontend content policies
DROP POLICY IF EXISTS "Public content is viewable by everyone" ON frontend_content;
CREATE POLICY "Public content is viewable by everyone"
ON frontend_content FOR SELECT
USING (true);

-- Comments policies (if missing)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'comments' AND policyname = 'Comments are viewable by everyone'
  ) THEN
    DROP POLICY IF EXISTS "Comments are viewable by everyone" ON comments;
    CREATE POLICY "Comments are viewable by everyone"
    ON comments FOR SELECT
    USING (is_deleted = false);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'comments' AND policyname = 'Authenticated users can create comments'
  ) THEN
    DROP POLICY IF EXISTS "Authenticated users can create comments" ON comments;
    CREATE POLICY "Authenticated users can create comments"
    ON comments FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Blog posts policies (if missing)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'blog_posts' AND policyname = 'Authors can manage their blog posts'
  ) THEN
    DROP POLICY IF EXISTS "Authors can manage their blog posts" ON blog_posts;
    CREATE POLICY "Authors can manage their blog posts"
    ON blog_posts FOR ALL
    USING (auth.uid() = author_id);
  END IF;
END $$;

-- Stories policies (if missing)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'stories' AND policyname = 'Users can view their own stories'
  ) THEN
    DROP POLICY IF EXISTS "Users can view their own stories" ON stories;
    CREATE POLICY "Users can view their own stories"
    ON stories FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'stories' AND policyname = 'Users can create stories'
  ) THEN
    DROP POLICY IF EXISTS "Users can create stories" ON stories;
    CREATE POLICY "Users can create stories"
    ON stories FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'stories' AND policyname = 'Users can update their own stories'
  ) THEN
    DROP POLICY IF EXISTS "Users can update their own stories" ON stories;
    CREATE POLICY "Users can update their own stories"
    ON stories FOR UPDATE
    USING (auth.uid() = user_id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'stories' AND policyname = 'Users can delete their own stories'
  ) THEN
    DROP POLICY IF EXISTS "Users can delete their own stories" ON stories;
    CREATE POLICY "Users can delete their own stories"
    ON stories FOR DELETE
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- =====================================================
-- CREATE VIEWS (Safe - only if columns exist)
-- =====================================================

-- View for user statistics
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'stories' AND column_name = 'status'
  ) THEN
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
    
    -- View for popular stories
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
    
    -- View for trending stories (last 7 days)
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

-- =====================================================
-- INSERT DEFAULT CATEGORIES (Optional)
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
-- MIGRATION COMPLETE!
-- =====================================================
-- ✅ All missing columns added
-- ✅ All constraints added safely
-- ✅ All RLS policies created/fixed
-- ✅ All triggers created
-- ✅ All indexes created
-- ✅ All helper functions created
-- ✅ All views created
-- ✅ Default categories inserted
-- 
-- Your database is now 100% compatible with the full schema!
-- =====================================================

