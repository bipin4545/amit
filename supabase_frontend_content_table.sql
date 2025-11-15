-- =====================================================
-- FRONTEND CONTENT MANAGEMENT TABLE
-- Story AI Finder Hub - CMS Content Storage
-- =====================================================
-- Run this in Supabase SQL Editor to enable
-- frontend content management from admin panel
-- =====================================================

-- Create frontend_content table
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

-- Insert default content (optional - can be done via admin panel)
-- Uncomment below if you want to pre-populate with default content

/*
INSERT INTO frontend_content (section, content) VALUES
('hero', '{
  "welcomeText": "Welcome to Smut Story Finder!",
  "title1": "Safe, Secure & Private",
  "title2": "AI Smut Story Generation",
  "description": "Your privacy is important to us. Our platform guarantees confidentiality, ensuring that your preferences remain private while you explore our AI smut story generator.",
  "ctaButton": "Start Creating",
  "ctaButtonSecondary": "Explore Stories"
}'::jsonb),
('footer', '{
  "description": "Smut Story Finder is a top AI-driven platform for generating custom smut stories. Create personalized, stories instantly based on your specific desires. Experience tailored AI smut story creation.",
  "copyright": "© 2024 SmutStoryFinder.ai. All rights reserved.",
  "disclaimer": "🔞 this is demo contnet.",
  "footerNote": "SmutStoryFinder.ai uses advanced AI technology to generate fictional adult content. All stories are works of fiction and any resemblance to real persons is purely coincidental."
}'::jsonb),
('howItWorks', '{
  "title": "How It Works",
  "subtitle": "Create your perfect story in just a few simple steps",
  "steps": [
    {
      "title": "Create Your Preferences",
      "description": "Tell us what you''re in the mood for - romance type, characters, setting, and spice level."
    },
    {
      "title": "AI Generates Your Story",
      "description": "Our advanced AI creates a personalized story based on your exact preferences and desires."
    },
    {
      "title": "Read & Enjoy",
      "description": "Dive into your custom story, edit it, regenerate parts, or create new variations."
    },
    {
      "title": "Share & Discover",
      "description": "Publish your favorites and discover amazing stories from our community."
    }
  ]
}'::jsonb),
('about', '{
  "heroTitle": "Our Story: Smut Story Finder\nHey there! We''re\nHere?",
  "heroDescription": "Welcome to SmutStoryFinder.ai! Launched in 2025, our platform is dedicated to helping you easily discover, explore, and enjoy unique adult stories. With an intuitive search engine powered by AI, we are committed to providing a diverse range of high-quality, engaging content that matches your preferences."
}'::jsonb)
ON CONFLICT (section) DO NOTHING;
*/

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
-- Table created successfully!
-- You can now use the admin panel at /admin/content
-- to manage frontend content easily.
-- =====================================================

