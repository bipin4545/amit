import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

// Create admin client with service role key for bypassing RLS
const getAdminSupabase = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (supabaseServiceKey && supabaseUrl) {
    return createClient<Database>(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }
  
  return null;
};

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { error: 'Post slug is required' },
        { status: 400 }
      );
    }

    // Find post by slug
    const { data: post, error: fetchError } = await (adminSupabase as any)
      .from('blog_posts')
      .select('id, views')
      .eq('slug', slug)
      .eq('is_deleted', false)
      .single();

    if (fetchError || !post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    // Increment views
    const { data: updatedPost, error: updateError } = await (adminSupabase as any)
      .from('blog_posts')
      .update({ views: (post.views || 0) + 1 })
      .eq('id', post.id)
      .select('views')
      .single();

    if (updateError) {
      console.error('Error incrementing views:', updateError);
      return NextResponse.json(
        { error: 'Failed to update views' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      views: updatedPost.views
    });

  } catch (error: any) {
    console.error('View increment error:', error);
    return NextResponse.json(
      { error: 'Failed to increment views' },
      { status: 500 }
    );
  }
}

