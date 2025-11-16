import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Get target from request
    const { storyId, blogPostId, commentId } = await request.json();

    // Validate that exactly one target is provided
    const targetsProvided = [storyId, blogPostId, commentId].filter(Boolean).length;
    if (targetsProvided !== 1) {
      return NextResponse.json(
        { error: 'Provide exactly one of: storyId, blogPostId, or commentId' },
        { status: 400 }
      );
    }

    // Check if already liked
    let query = supabase
      .from('likes')
      .select('id')
      .eq('user_id', user.id);

    if (storyId) query = query.eq('story_id', storyId);
    if (blogPostId) query = query.eq('blog_post_id', blogPostId);
    if (commentId) query = query.eq('comment_id', commentId);

    const { data: existing } = await query.single();

    if (existing) {
      return NextResponse.json(
        { error: 'Already liked' },
        { status: 400 }
      );
    }

    // Add like
    const likeData: any = { user_id: user.id };
    if (storyId) likeData.story_id = storyId;
    if (blogPostId) likeData.blog_post_id = blogPostId;
    if (commentId) likeData.comment_id = commentId;

    const { error: insertError } = await supabase
      .from('likes')
      .insert(likeData);

    if (insertError) {
      console.error('Like insert error:', insertError);
      return NextResponse.json(
        { error: 'Failed to add like' },
        { status: 500 }
      );
    }

    // Trigger will auto-update counter and create notification
    return NextResponse.json({
      success: true,
      message: 'Liked successfully'
    });

  } catch (error: any) {
    console.error('Like error:', error);
    return NextResponse.json(
      { error: 'Failed to add like' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Get authenticated user
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Get target from request
    const { storyId, blogPostId, commentId } = await request.json();

    // Build delete query
    let query = supabase
      .from('likes')
      .delete()
      .eq('user_id', user.id);

    if (storyId) query = query.eq('story_id', storyId);
    else if (blogPostId) query = query.eq('blog_post_id', blogPostId);
    else if (commentId) query = query.eq('comment_id', commentId);
    else {
      return NextResponse.json(
        { error: 'Provide storyId, blogPostId, or commentId' },
        { status: 400 }
      );
    }

    const { error: deleteError } = await query;

    if (deleteError) {
      return NextResponse.json(
        { error: 'Failed to remove like' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Like removed successfully'
    });

  } catch (error: any) {
    console.error('Unlike error:', error);
    return NextResponse.json(
      { error: 'Failed to remove like' },
      { status: 500 }
    );
  }
}

