import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    // Check total stories in database
    const { count: totalStories, error: totalError } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true });

    if (totalError) {
      return NextResponse.json({
        error: 'Database error',
        details: totalError.message
      }, { status: 500 });
    }

    // Check published stories
    const { count: publishedStories, error: publishedError } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .eq('is_public', true)
      .eq('is_deleted', false);

    // Check all published stories (sample)
    const { data: publishedStoriesData, error: publishedDataError } = await supabase
      .from('stories')
      .select('id, title, user_id, status, is_public, is_deleted, created_at')
      .eq('status', 'published')
      .eq('is_public', true)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(10);

    // Check stories by status
    const { data: statusCounts } = await supabase
      .from('stories')
      .select('status, count', { count: 'exact' })
      .select('status');

    // Manual count by status
    const draftCount = await supabase.from('stories').select('*', { count: 'exact', head: true }).eq('status', 'draft');
    const publishedCount = await supabase.from('stories').select('*', { count: 'exact', head: true }).eq('status', 'published');
    const archivedCount = await supabase.from('stories').select('*', { count: 'exact', head: true }).eq('status', 'archived');

    return NextResponse.json({
      database_status: 'connected',
      total_stories_in_db: totalStories || 0,
      published_public_stories: publishedStories || 0,
      published_stories_sample: publishedStoriesData || [],
      status_breakdown: {
        draft: draftCount.count || 0,
        published: publishedCount.count || 0,
        archived: archivedCount.count || 0
      },
      errors: {
        total: (totalError as any)?.message,
        published: (publishedError as any)?.message,
        published_data: (publishedDataError as any)?.message
      }
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Server error',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
