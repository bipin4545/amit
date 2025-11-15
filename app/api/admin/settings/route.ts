import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const adminSupabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// GET - Fetch settings
export async function GET(request: NextRequest) {
  try {
    // Fetch settings from database (using a settings table or single row)
    const { data: settings, error } = await adminSupabase
      .from('admin_settings')
      .select('*')
      .single();

    if (error) {
      // If table doesn't exist or no settings found, return defaults
      if (error.code === 'PGRST116') {
        return NextResponse.json({
          settings: {
            siteName: 'Story AI Finder Hub',
            siteDescription: 'Create amazing AI-powered romance stories',
            maintenanceMode: false,
            allowRegistration: true,
            requireEmailVerification: false,
            maxStoriesPerUser: 50,
            maxStoryLength: 10000,
            allowAdultContent: true,
            autoPublishStories: false
          }
        });
      }
      throw error;
    }

    // Map database column names (snake_case) to frontend format (camelCase)
    const mappedSettings = {
      siteName: settings.site_name || settings.siteName || 'Story AI Finder Hub',
      siteDescription: settings.site_description || settings.siteDescription || 'Create amazing AI-powered romance stories',
      maintenanceMode: settings.maintenance_mode !== undefined ? settings.maintenance_mode : (settings.maintenanceMode !== undefined ? settings.maintenanceMode : false),
      allowRegistration: settings.allow_registration !== undefined ? settings.allow_registration : (settings.allowRegistration !== undefined ? settings.allowRegistration : true),
      requireEmailVerification: settings.require_email_verification !== undefined ? settings.require_email_verification : (settings.requireEmailVerification !== undefined ? settings.requireEmailVerification : false),
      maxStoriesPerUser: settings.max_stories_per_user || settings.maxStoriesPerUser || 50,
      maxStoryLength: settings.max_story_length || settings.maxStoryLength || 10000,
      allowAdultContent: settings.allow_adult_content !== undefined ? settings.allow_adult_content : (settings.allowAdultContent !== undefined ? settings.allowAdultContent : true),
      autoPublishStories: settings.auto_publish_stories !== undefined ? settings.auto_publish_stories : (settings.autoPublishStories !== undefined ? settings.autoPublishStories : false),
      openaiApiKey: settings.openai_api_key || settings.openaiApiKey || '',
      supabaseUrl: settings.supabase_url || settings.supabaseUrl || '',
      supabaseKey: settings.supabase_key || settings.supabaseKey || '',
      smtpHost: settings.smtp_host || settings.smtpHost || '',
      smtpPort: settings.smtp_port || settings.smtpPort || '',
      smtpUser: settings.smtp_user || settings.smtpUser || '',
      smtpPassword: settings.smtp_password || settings.smtpPassword || ''
    };

    return NextResponse.json({ settings: mappedSettings });

  } catch (error: any) {
    console.error('Error fetching settings:', error);
    // Return default settings on error
    return NextResponse.json({
      settings: {
        siteName: 'Story AI Finder Hub',
        siteDescription: 'Create amazing AI-powered romance stories',
        maintenanceMode: false,
        allowRegistration: true,
        requireEmailVerification: false,
        maxStoriesPerUser: 50,
        maxStoryLength: 10000,
        allowAdultContent: true,
        autoPublishStories: false
      }
    });
  }
}

// POST/PUT - Save settings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { settings } = body;

    if (!settings) {
      return NextResponse.json(
        { error: 'Settings data is required' },
        { status: 400 }
      );
    }

    // Map frontend format (camelCase) to database column names (snake_case)
    const dbSettings = {
      id: 1, // Single row for settings
      site_name: settings.siteName,
      site_description: settings.siteDescription,
      maintenance_mode: settings.maintenanceMode,
      allow_registration: settings.allowRegistration,
      require_email_verification: settings.requireEmailVerification,
      max_stories_per_user: settings.maxStoriesPerUser,
      max_story_length: settings.maxStoryLength,
      allow_adult_content: settings.allowAdultContent,
      auto_publish_stories: settings.autoPublishStories,
      openai_api_key: settings.openaiApiKey || '',
      supabase_url: settings.supabaseUrl || '',
      supabase_key: settings.supabaseKey || '',
      smtp_host: settings.smtpHost || '',
      smtp_port: settings.smtpPort || '',
      smtp_user: settings.smtpUser || '',
      smtp_password: settings.smtpPassword || '',
      updated_at: new Date().toISOString()
    };

    // Upsert settings (insert or update)
    const { data, error } = await adminSupabase
      .from('admin_settings')
      .upsert(dbSettings)
      .select()
      .single();

    if (error) {
      console.error('Error saving settings:', error);
      return NextResponse.json(
        { error: 'Failed to save settings', details: error.message },
        { status: 500 }
      );
    }

    // Map database response back to frontend format
    const mappedSettings = {
      siteName: data.site_name || data.siteName,
      siteDescription: data.site_description || data.siteDescription,
      maintenanceMode: data.maintenance_mode !== undefined ? data.maintenance_mode : data.maintenanceMode,
      allowRegistration: data.allow_registration !== undefined ? data.allow_registration : data.allowRegistration,
      requireEmailVerification: data.require_email_verification !== undefined ? data.require_email_verification : data.requireEmailVerification,
      maxStoriesPerUser: data.max_stories_per_user || data.maxStoriesPerUser,
      maxStoryLength: data.max_story_length || data.maxStoryLength,
      allowAdultContent: data.allow_adult_content !== undefined ? data.allow_adult_content : data.allowAdultContent,
      autoPublishStories: data.auto_publish_stories !== undefined ? data.auto_publish_stories : data.autoPublishStories,
      openaiApiKey: data.openai_api_key || data.openaiApiKey || '',
      supabaseUrl: data.supabase_url || data.supabaseUrl || '',
      supabaseKey: data.supabase_key || data.supabaseKey || '',
      smtpHost: data.smtp_host || data.smtpHost || '',
      smtpPort: data.smtp_port || data.smtpPort || '',
      smtpUser: data.smtp_user || data.smtpUser || '',
      smtpPassword: data.smtp_password || data.smtpPassword || ''
    };

    return NextResponse.json({
      success: true,
      message: 'Settings saved successfully',
      settings: mappedSettings
    });

  } catch (error: any) {
    console.error('Error saving settings:', error);
    return NextResponse.json(
      { error: 'Failed to save settings', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  return POST(request); // Use same logic as POST
}

