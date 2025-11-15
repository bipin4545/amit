-- Add cover_image column to stories table if it doesn't exist
-- Run this in Supabase SQL Editor

ALTER TABLE stories ADD COLUMN IF NOT EXISTS cover_image TEXT;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'stories' 
AND column_name = 'cover_image';

