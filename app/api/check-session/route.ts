import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    // Check session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    // Check user
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    return NextResponse.json({
      session: {
        exists: !!session,
        user_id: session?.user?.id,
        access_token_exists: !!session?.access_token,
        refresh_token_exists: !!session?.refresh_token,
        expires_at: session?.expires_at,
        error: sessionError?.message
      },
      user: {
        exists: !!user,
        user_id: user?.id,
        email: user?.email,
        error: userError?.message
      },
      cookies: {
        has_access_token: request.headers.get('cookie')?.includes('sb-access-token'),
        has_refresh_token: request.headers.get('cookie')?.includes('sb-refresh-token')
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Session check failed',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
