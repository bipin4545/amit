-- Fix Row Level Security (RLS) Policies for blog_posts table
-- Run this in Supabase SQL Editor

-- Step 1: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Anyone can view published blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Published blog posts are viewable by everyone" ON blog_posts;
DROP POLICY IF EXISTS "Authenticated users can create blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Authenticated users can update blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Authenticated users can delete blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Public can create blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Public can update blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Public can delete blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Authors can manage their blog posts" ON blog_posts;
DROP POLICY IF EXISTS "Allow insert for authenticated users" ON blog_posts;
DROP POLICY IF EXISTS "Allow update for authenticated users" ON blog_posts;
DROP POLICY IF EXISTS "Allow delete for authenticated users" ON blog_posts;

-- Step 2: Create policy for public read access (anyone can view published posts)
CREATE POLICY "Published blog posts are viewable by everyone"
ON blog_posts FOR SELECT
USING (
  status = 'published' 
  AND is_deleted = false
  AND (published_at IS NULL OR published_at <= NOW())
);

-- Step 3: Create policy for authenticated users to insert blog posts
-- This allows any authenticated user to create blog posts
CREATE POLICY "Allow insert for authenticated users"
ON blog_posts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id OR author_id IS NULL);

-- Alternative: If you want to allow inserts without checking author_id:
-- CREATE POLICY "Allow insert for authenticated users"
-- ON blog_posts FOR INSERT
-- TO authenticated
-- WITH CHECK (true);

-- Step 4: Create policy for authenticated users to update their own blog posts
CREATE POLICY "Allow update for authenticated users"
ON blog_posts FOR UPDATE
TO authenticated
USING (auth.uid() = author_id OR author_id IS NULL)
WITH CHECK (auth.uid() = author_id OR author_id IS NULL);

-- Step 5: Create policy for authenticated users to delete their own blog posts
CREATE POLICY "Allow delete for authenticated users"
ON blog_posts FOR DELETE
TO authenticated
USING (auth.uid() = author_id OR author_id IS NULL);

-- Step 6: Verify policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'blog_posts' 
  AND schemaname = 'public'
ORDER BY policyname;
