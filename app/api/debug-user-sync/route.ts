import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: Request) {
  try {
    // Get admin supabase client
    const adminSupabase = supabase;

    // Check total auth users
    const { data: authUsers, error: authError } = await adminSupabase.auth.admin.listUsers();

    // Check user profiles count
    const { count: profilesCount, error: profilesError } = await adminSupabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true });

    // Get sample profiles
    const { data: profiles, error: profilesDataError } = await adminSupabase
      .from('user_profiles')
      .select('*')
      .limit(5);

    // Check if trigger exists
    const { data: triggers, error: triggerError } = await adminSupabase.rpc('sql', {
      query: `
        SELECT trigger_name, event_manipulation, event_object_table, action_statement
        FROM information_schema.triggers
        WHERE event_object_table = 'users'
        AND trigger_schema = 'auth'
        AND trigger_name = 'on_auth_user_created'
      `
    });

    return NextResponse.json({
      database_status: 'checked',
      auth_users: {
        count: authUsers?.users?.length || 0,
        error: authError?.message
      },
      user_profiles: {
        count: profilesCount || 0,
        error: profilesError?.message,
        sample: profiles || []
      },
      trigger_check: {
        found: !!triggers,
        details: triggers,
        error: triggerError?.message
      },
      analysis: {
        mismatch: (authUsers?.users?.length || 0) !== (profilesCount || 0),
        auth_users_count: authUsers?.users?.length || 0,
        profiles_count: profilesCount || 0
      }
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Debug check failed',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
