-- Migration to update existing story slugs to SEO-friendly format
-- Run this in Supabase SQL Editor or as a migration

-- First, backup existing slugs (optional but recommended)
CREATE TABLE IF NOT EXISTS story_slugs_backup AS
SELECT id, slug, title FROM stories WHERE slug IS NOT NULL;

-- Update slugs to use new SEO-friendly format
UPDATE stories
SET slug = CASE
  -- Generate SEO-friendly slug from title
  WHEN title IS NOT NULL AND title != '' THEN
    LOWER(
      REGEXP_REPLACE(
        REGEXP_REPLACE(
          REGEXP_REPLACE(title, '[^a-zA-Z0-9\s-]', '', 'g'),
          '\s+', '-', 'g'
        ),
        '^-+|-+$', '', 'g'
      )
    )
  ELSE
    -- Fallback for empty titles
    'story-' || id::text
END
WHERE slug IS NOT NULL;

-- Handle uniqueness conflicts by adding numeric suffixes
-- This query will add numbers to duplicate slugs
WITH slug_duplicates AS (
  SELECT
    id,
    slug,
    ROW_NUMBER() OVER (PARTITION BY slug ORDER BY created_at) as rn
  FROM stories
  WHERE slug IS NOT NULL
),
updated_slugs AS (
  SELECT
    id,
    CASE
      WHEN rn > 1 THEN slug || '-' || (rn - 1)::text
      ELSE slug
    END as new_slug
  FROM slug_duplicates
)
UPDATE stories
SET slug = updated_slugs.new_slug
FROM updated_slugs
WHERE stories.id = updated_slugs.id;

-- Clean up: Remove any remaining invalid slugs
UPDATE stories
SET slug = 'story-' || id::text
WHERE slug IS NULL
   OR slug = ''
   OR NOT (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- Add index for better performance (if not exists)
CREATE INDEX IF NOT EXISTS idx_stories_slug ON stories(slug);

-- Verify the migration
SELECT
  COUNT(*) as total_stories,
  COUNT(CASE WHEN slug IS NOT NULL THEN 1 END) as stories_with_slugs,
  COUNT(DISTINCT slug) as unique_slugs
FROM stories;

-- Show a few examples
SELECT id, title, slug
FROM stories
WHERE slug IS NOT NULL
ORDER BY created_at DESC
LIMIT 10;
