import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function GET() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      return NextResponse.json({
        error: error.message,
        authenticated: false,
        user: null
      });
    }

    return NextResponse.json({
      authenticated: !!user,
      user: user ? {
        id: user.id,
        email: user.email,
        created_at: user.created_at
      } : null
    });
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to check authentication',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
