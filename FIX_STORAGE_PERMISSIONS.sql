-- Fix Storage Permissions for blog_images bucket
-- Run this in Supabase SQL Editor

-- Step 1: Ensure bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog_images', 'blog_images', true)
ON CONFLICT (id) DO UPDATE 
SET public = true;

-- Step 2: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Public blog images are viewable by everyone" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload blog images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload blog images" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload blog images" ON storage.objects;

-- Step 3: Create policy for public read access (anyone can view images)
CREATE POLICY "Public blog images are viewable by everyone"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog_images');

-- Step 4: Create policy for public upload (anyone can upload - for admin panel)
-- If you want only authenticated users, use the authenticated version below
CREATE POLICY "Public can upload blog images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'blog_images');

-- Alternative: If you want only authenticated users to upload, use this instead:
-- CREATE POLICY "Authenticated users can upload blog images"
-- ON storage.objects FOR INSERT
-- WITH CHECK (
--   bucket_id = 'blog_images' 
--   AND auth.role() = 'authenticated'
-- );

-- Step 5: Allow updates (optional - for replacing images)
CREATE POLICY "Public can update blog images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'blog_images')
WITH CHECK (bucket_id = 'blog_images');

-- Step 6: Allow deletes (optional - for removing images)
CREATE POLICY "Public can delete blog images"
ON storage.objects FOR DELETE
USING (bucket_id = 'blog_images');

-- Verify policies (check in Supabase Dashboard > Storage > blog_images > Policies)
-- Or use this query to see all policies for the bucket:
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
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
  AND policyname LIKE '%blog_images%';

