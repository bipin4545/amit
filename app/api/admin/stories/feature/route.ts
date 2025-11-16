import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

// Helper to check admin access
async function isAdmin(userId: string): Promise<boolean> {
  const { data: profile } = await (supabase
    .from('user_profiles')
    .select('role')
    .eq('id', userId)
    .single() as any);

  return profile?.role === 'admin';
}

export async function POST(request: NextRequest) {
  try {
    // 1. Get authenticated user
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

    // 2. Check if user is admin
    if (!(await isAdmin(user.id))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // 3. Get story ID and feature status
    const { storyId, isFeatured } = await request.json();

    if (!storyId) {
      return NextResponse.json(
        { error: 'Story ID is required' },
        { status: 400 }
      );
    }

    // 4. Update story
    const { data: story, error: updateError } = await (supabase
      .from('stories') as any)
      .update({ is_featured: isFeatured })
      .eq('id', storyId)
      .select('id, title, is_featured')
      .single();

    if (updateError || !story) {
      return NextResponse.json(
        { error: 'Failed to update story' },
        { status: 500 }
      );
    }

    // 5. Log admin action
    await (supabase.from('admin_logs') as any)
      .insert({
        admin_id: user.id,
        action: isFeatured ? 'feature_story' : 'unfeature_story',
        resource_type: 'story',
        resource_id: storyId,
        changes: {
          is_featured: isFeatured
        }
      });

    return NextResponse.json({
      success: true,
      message: `Story ${isFeatured ? 'featured' : 'unfeatured'} successfully`,
      story: story
    });

  } catch (error: any) {
    console.error('Feature story error:', error);
    return NextResponse.json(
      { error: 'Failed to feature story' },
      { status: 500 }
    );
  }
}

