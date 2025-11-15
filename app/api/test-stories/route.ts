import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Database } from '@/lib/database.types';

export async function GET(request: Request) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      return NextResponse.json({
        error: 'No authorization header',
        authenticated: false
      }, { status: 401 });
    }

    // Create authenticated client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    const authenticatedSupabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Test user authentication
    const { data: { user }, error: userError } = await authenticatedSupabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({
        error: userError?.message || 'User not authenticated',
        authenticated: false
      }, { status: 401 });
    }

    // Test fetching user's stories
    const { data: stories, error: storiesError } = await authenticatedSupabase
      .from('stories')
      .select('id, title, user_id, created_at')
      .eq('user_id', user.id)
      .limit(5);

    return NextResponse.json({
      authenticated: true,
      user: { id: user.id, email: user.email },
      stories: stories || [],
      error: storiesError?.message || null
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Server error',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
