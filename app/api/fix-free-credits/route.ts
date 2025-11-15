import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    // Create admin client with service role key
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({
        error: 'Missing Supabase configuration'
      }, { status: 500 });
    }

    const adminSupabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Update all free users to have 3 credits instead of 50
    const { data: updatedUsers, error: updateError } = await adminSupabase
      .from('user_profiles')
      .update({ credits: 3 })
      .eq('subscription_plan', 'free')
      .neq('credits', 3) // Only update users who don't already have 3 credits
      .select('id, email, credits, subscription_plan');

    if (updateError) {
      return NextResponse.json({
        error: 'Failed to update user credits',
        details: updateError.message
      }, { status: 500 });
    }

    // Get count of affected users
    const { count: affectedCount, error: countError } = await adminSupabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .eq('subscription_plan', 'free')
      .eq('credits', 3);

    return NextResponse.json({
      success: true,
      message: 'Updated free users to have 3 credits',
      affected_users: updatedUsers?.length || 0,
      total_free_users_with_3_credits: affectedCount || 0,
      updated_users_sample: updatedUsers?.slice(0, 5) || []
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Update failed',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
