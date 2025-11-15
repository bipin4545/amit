-- =====================================================
-- BLOG POSTS FEATURE IMAGE MIGRATION
-- Add feature_image column to blog_posts table
-- =====================================================

-- Add feature_image column if it doesn't exist
ALTER TABLE blog_posts 
ADD COLUMN IF NOT EXISTS feature_image TEXT;

-- Add index for better performance (optional)
CREATE INDEX IF NOT EXISTS idx_blog_posts_feature_image 
ON blog_posts(feature_image) 
WHERE feature_image IS NOT NULL;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
-- Feature image column added successfully!
-- You can now use feature images in blog posts.
-- =====================================================

