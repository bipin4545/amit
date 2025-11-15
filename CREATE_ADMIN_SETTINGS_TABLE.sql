-- Create admin_settings table for storing system settings
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS admin_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Single row table
  
  -- General Settings
  site_name TEXT DEFAULT 'Story AI Finder Hub',
  site_description TEXT DEFAULT 'Create amazing AI-powered romance stories',
  maintenance_mode BOOLEAN DEFAULT false,
  allow_registration BOOLEAN DEFAULT true,
  require_email_verification BOOLEAN DEFAULT false,
  
  -- Content Settings
  max_stories_per_user INTEGER DEFAULT 50,
  max_story_length INTEGER DEFAULT 10000,
  allow_adult_content BOOLEAN DEFAULT true,
  auto_publish_stories BOOLEAN DEFAULT false,
  
  -- API Settings (stored for reference, but should use env vars in production)
  openai_api_key TEXT DEFAULT '',
  supabase_url TEXT DEFAULT '',
  supabase_key TEXT DEFAULT '',
  
  -- Email Settings (stored for reference, but should use env vars in production)
  smtp_host TEXT DEFAULT '',
  smtp_port TEXT DEFAULT '',
  smtp_user TEXT DEFAULT '',
  smtp_password TEXT DEFAULT '',
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings if not exists
INSERT INTO admin_settings (id, site_name, site_description)
VALUES (1, 'Story AI Finder Hub', 'Create amazing AI-powered romance stories')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can read settings (via service role in API)
CREATE POLICY "Admins can read settings"
ON admin_settings FOR SELECT
USING (true); -- API will handle admin authentication

-- Policy: Only admins can update settings (via service role in API)
CREATE POLICY "Admins can update settings"
ON admin_settings FOR UPDATE
USING (true); -- API will handle admin authentication

-- Policy: Only admins can insert settings (via service role in API)
CREATE POLICY "Admins can insert settings"
ON admin_settings FOR INSERT
WITH CHECK (true); -- API will handle admin authentication

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_admin_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_admin_settings_timestamp ON admin_settings;
CREATE TRIGGER update_admin_settings_timestamp
BEFORE UPDATE ON admin_settings
FOR EACH ROW
EXECUTE FUNCTION update_admin_settings_updated_at();

