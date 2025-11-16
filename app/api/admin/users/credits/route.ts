import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

// Helper to check admin access
async function isAdmin(userId: string): Promise<boolean> {
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', userId)
    .single();

  const profileData: any = profile;
  return profileData?.role === 'admin';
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

    // 3. Get request data
    const { targetUserId, credits, reason, action } = await request.json();

    if (!targetUserId || !credits || credits <= 0 || credits > 1000) {
      return NextResponse.json(
        { error: 'Invalid data. Credits must be between 1 and 1000.' },
        { status: 400 }
      );
    }

    // 4. Perform action
    if (action === 'add') {
      await (supabase.rpc as any)('add_user_credits', {
        p_user_id: targetUserId,
        p_credits: credits,
        p_description: reason || 'Admin bonus'
      });
    } else if (action === 'deduct') {
      const canDeduct = await (supabase.rpc as any)('deduct_user_credits', {
        p_user_id: targetUserId,
        p_credits: credits,
        p_description: reason || 'Admin adjustment'
      });

      if (!canDeduct) {
        return NextResponse.json(
          { error: 'User does not have enough credits' },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be "add" or "deduct".' },
        { status: 400 }
      );
    }

    // 5. Log admin action
    await (supabase.from('admin_logs') as any)
      .insert({
        admin_id: user.id,
        action: `${action}_credits`,
        resource_type: 'user',
        resource_id: targetUserId,
        changes: {
          credits_changed: action === 'add' ? credits : -credits,
          reason: reason
        }
      });

    // 6. Get updated user data
    const { data: updatedProfile } = await supabase
      .from('user_profiles')
      .select('credits, username, full_name')
      .eq('id', targetUserId)
      .single();

    const profileData: any = updatedProfile;

    return NextResponse.json({
      success: true,
      message: `Successfully ${action === 'add' ? 'added' : 'deducted'} ${credits} credits`,
      user: {
        id: targetUserId,
        username: profileData?.username,
        full_name: profileData?.full_name,
        credits: profileData?.credits
      }
    });

  } catch (error: any) {
    console.error('Admin credits operation error:', error);
    return NextResponse.json(
      { error: 'Failed to update credits' },
      { status: 500 }
    );
  }
}

