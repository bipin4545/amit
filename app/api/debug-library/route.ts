import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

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

    // Test database connection
    const { data: testData, error: testError } = await supabase
      .from('stories')
      .select('count', { count: 'exact', head: true });

    if (testError) {
      return NextResponse.json({
        authenticated: true,
        user_id: user.id,
        database_error: testError.message,
        error_code: testError.code,
        step: 'database_connection_test'
      }, { status: 500 });
    }

    // Get user's stories count
    const { count: userStoriesCount, error: countError } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_deleted', false);

    if (countError) {
      return NextResponse.json({
        authenticated: true,
        user_id: user.id,
        database_connected: true,
        count_error: countError.message,
        error_code: countError.code,
        step: 'user_stories_count'
      }, { status: 500 });
    }

    // Get all user's stories (including deleted and draft)
    const { data: allUserStories, error: allStoriesError } = await supabase
      .from('stories')
      .select('id, title, status, is_deleted, is_public, created_at, updated_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    // Get user's published stories
    const { count: publishedStoriesCount } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'published')
      .eq('is_deleted', false);

    // Get user's deleted stories
    const { count: deletedStoriesCount } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_deleted', true);

    // Get actual stories (the ones library shows)
    const { data: stories, error: storiesError } = await supabase
      .from('stories')
      .select('id, title, created_at, is_deleted, user_id')
      .eq('user_id', user.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(3);

    return NextResponse.json({
      authenticated: true,
      user_id: user.id,
      database_connected: true,
      story_counts: {
        total_user_stories: allUserStories?.length || 0,
        active_stories: userStoriesCount || 0,
        published_stories: publishedStoriesCount || 0,
        deleted_stories: deletedStoriesCount || 0
      },
      all_user_stories: allUserStories?.map(story => ({
        id: story.id,
        title: story.title,
        status: story.status,
        is_deleted: story.is_deleted,
        is_public: story.is_public,
        created_at: story.created_at
      })) || [],
      library_stories_sample: stories || [],
      stories_error: storiesError?.message || null,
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
