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

// GET - Fetch public settings (maintenance mode, allow registration, require email verification)
// This endpoint is public and doesn't require authentication
export async function GET(request: NextRequest) {
  // Default response - always return 200 with defaults
  const defaultResponse = {
    maintenanceMode: false,
    allowRegistration: true,
    requireEmailVerification: false,
    siteName: 'Story AI Finder Hub'
  };

  try {
    // Check if environment variables are set
    if (!supabaseUrl || !supabaseServiceKey) {
      console.warn('Supabase environment variables not set, returning defaults');
      return NextResponse.json(defaultResponse, { status: 200 });
    }

    // Try to fetch settings from database
    const { data: settings, error } = await adminSupabase
      .from('admin_settings')
      .select('maintenance_mode, allow_registration, require_email_verification, site_name')
      .single();

    // If error (table doesn't exist, no data, etc.), return defaults
    if (error) {
      console.warn('Error fetching admin_settings:', error.message || error);
      return NextResponse.json(defaultResponse, { status: 200 });
    }

    // If settings found, map and return
    if (settings) {
      return NextResponse.json({
        maintenanceMode: settings.maintenance_mode || false,
        allowRegistration: settings.allow_registration !== undefined ? settings.allow_registration : true,
        requireEmailVerification: settings.require_email_verification !== undefined ? settings.require_email_verification : false,
        siteName: settings.site_name || 'Story AI Finder Hub'
      }, { status: 200 });
    }

    // No settings found, return defaults
    return NextResponse.json(defaultResponse, { status: 200 });

  } catch (error: any) {
    // Catch any unexpected errors and return defaults with 200 status
    console.error('Unexpected error fetching public settings:', error);
    return NextResponse.json(defaultResponse, { status: 200 });
  }
}

