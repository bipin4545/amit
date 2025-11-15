import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    // Create admin client with service role key
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({
        error: 'Missing Supabase configuration',
        details: 'NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set'
      }, { status: 500 });
    }

    const adminSupabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Get all auth users
    const { data: authData, error: authError } = await adminSupabase.auth.admin.listUsers();

    if (authError) {
      return NextResponse.json({
        error: 'Failed to get auth users',
        details: authError.message
      }, { status: 500 });
    }

    const authUsers = authData?.users || [];
    console.log(`Found ${authUsers.length} auth users`);

    let syncedCount = 0;
    let existingCount = 0;
    let errors = [];

    // For each auth user, ensure they have a profile
    for (const authUser of authUsers) {
      try {
        // Check if profile already exists
        const { data: existingProfile } = await adminSupabase
          .from('user_profiles')
          .select('id')
          .eq('id', authUser.id)
          .single();

        if (existingProfile) {
          existingCount++;
          continue;
        }

        // Create profile for this user
        const { error: insertError } = await adminSupabase
          .from('user_profiles')
          .insert({
            id: authUser.id,
            full_name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || null,
            username: authUser.user_metadata?.username ||
                     (authUser.email ? authUser.email.split('@')[0] + '_' + authUser.id.substring(0, 8) : null),
            credits: 50,
            subscription_plan: 'free',
            role: 'user',
            is_email_verified: authUser.email_confirmed_at ? true : false,
            last_login: authUser.last_sign_in_at || null,
            created_at: authUser.created_at,
            updated_at: authUser.created_at
          });

        if (insertError) {
          console.error(`Failed to create profile for user ${authUser.id}:`, insertError);
          errors.push({
            user_id: authUser.id,
            email: authUser.email,
            error: insertError.message
          });
        } else {
          syncedCount++;
          console.log(`Created profile for user: ${authUser.email || authUser.id}`);
        }

      } catch (err) {
        console.error(`Error processing user ${authUser.id}:`, err);
        errors.push({
          user_id: authUser.id,
          email: authUser.email,
          error: err instanceof Error ? err.message : String(err)
        });
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        total_auth_users: authUsers.length,
        synced_new_profiles: syncedCount,
        existing_profiles: existingCount,
        errors_count: errors.length
      },
      errors: errors.slice(0, 10) // Show first 10 errors
    });

  } catch (error) {
    console.error('User sync error:', error);
    return NextResponse.json({
      error: 'Sync failed',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
