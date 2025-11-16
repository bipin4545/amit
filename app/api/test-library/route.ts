import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError) {
      return NextResponse.json({
        authenticated: false,
        error: authError.message,
        step: 'authentication_check'
      }, { status: 401 });
    }

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        error: 'No user found',
        step: 'user_check'
      }, { status: 401 });
    }

    // Test database access
    const { data: stories, error: dbError } = await supabase
      .from('stories')
      .select('id, title, cover_image, user_id')
      .eq('user_id', user.id)
      .limit(5);

    if (dbError) {
      return NextResponse.json({
        authenticated: true,
        user_id: user.id,
        error: dbError.message,
        code: dbError.code,
        step: 'database_query'
      }, { status: 500 });
    }

    return NextResponse.json({
      authenticated: true,
      user_id: user.id,
      stories_count: stories?.length || 0,
      stories: stories?.map((story: any) => ({
        id: story.id,
        title: story.title,
        cover_image: story.cover_image,
        has_cover_image: !!story.cover_image,
        cover_image_type: story.cover_image ? (story.cover_image.startsWith('http') ? 'url' : 'relative_path') : null
      })),
      step: 'success'
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Server error',
      details: error instanceof Error ? error.message : String(error),
      step: 'server_error'
    }, { status: 500 });
  }
}
