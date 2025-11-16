import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

// Helper to check admin access
async function isAdmin(userId: string): Promise<boolean> {
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', userId)
    .single();

  return (profile as any)?.role === 'admin';
}

export async function GET(request: NextRequest) {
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

    // 3. Fetch dashboard stats
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // User stats
    const { count: totalUsers } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true });

    const { count: newUsersThisMonth } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());

    const { count: activeUsers } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .gte('last_login', sevenDaysAgo.toISOString());

    // Story stats
    const { count: totalStories } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('is_deleted', false);

    const { count: publishedStories } = await supabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .eq('is_public', true)
      .eq('is_deleted', false);

    const { data: storyStats } = await (supabase
      .from('stories')
      .select('views, likes')
      .eq('is_deleted', false) as any);

    const totalViews = storyStats?.reduce((sum: number, s: any) => sum + (s.views || 0), 0) || 0;
    const totalLikes = storyStats?.reduce((sum: number, s: any) => sum + (s.likes || 0), 0) || 0;

    // Blog stats
    const { count: totalBlogs } = await supabase
      .from('blog_posts')
      .select('*', { count: 'exact', head: true })
      .eq('is_deleted', false);

    const { count: publishedBlogs } = await supabase
      .from('blog_posts')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published');

    // Transaction stats
    const { data: transactions } = await (supabase
      .from('transactions')
      .select('amount, credits, status, type')
      .eq('status', 'completed') as any);

    const totalRevenue = transactions
      ?.filter((t: any) => t.type === 'credit_purchase' || t.type === 'subscription')
      .reduce((sum: number, t: any) => sum + (t.amount || 0), 0) || 0;

    const totalCreditsSold = transactions?.reduce((sum: number, t: any) => sum + (t.credits || 0), 0) || 0;

    // Engagement stats
    const { count: totalComments } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('is_deleted', false);

    const { count: totalLikesGiven } = await supabase
      .from('likes')
      .select('*', { count: 'exact', head: true });

    const { count: totalBookmarks } = await supabase
      .from('bookmarks')
      .select('*', { count: 'exact', head: true });

    const { count: totalFollows } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true });

    // Recent users
    const { data: recentUsers } = await (supabase
      .from('user_profiles')
      .select('id, username, full_name, email, credits, created_at')
      .order('created_at', { ascending: false })
      .limit(5) as any);

    // Recent stories
    const { data: recentStories } = await (supabase
      .from('stories')
      .select(`
        id, 
        title, 
        status, 
        views, 
        likes,
        created_at,
        author:user_profiles(username, full_name)
      `)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(5) as any);

    // Recent transactions
    const { data: recentTransactions } = await (supabase
      .from('transactions')
      .select(`
        id,
        type,
        amount,
        credits,
        status,
        created_at,
        user:user_profiles(username, full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(10) as any);

    // Return comprehensive dashboard data
    return NextResponse.json({
      overview: {
        users: {
          total: totalUsers || 0,
          new_this_month: newUsersThisMonth || 0,
          active: activeUsers || 0,
          growth: totalUsers && newUsersThisMonth 
            ? Math.round((newUsersThisMonth / totalUsers) * 100) 
            : 0
        },
        stories: {
          total: totalStories || 0,
          published: publishedStories || 0,
          total_views: totalViews,
          total_likes: totalLikes
        },
        blogs: {
          total: totalBlogs || 0,
          published: publishedBlogs || 0
        },
        revenue: {
          total: totalRevenue / 100, // Convert cents to dollars
          transactions: transactions?.length || 0,
          credits_sold: totalCreditsSold
        },
        engagement: {
          comments: totalComments || 0,
          likes: totalLikesGiven || 0,
          bookmarks: totalBookmarks || 0,
          follows: totalFollows || 0
        }
      },
      recent: {
        users: recentUsers || [],
        stories: recentStories || [],
        transactions: recentTransactions || []
      }
    });

  } catch (error: any) {
    console.error('Admin dashboard error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}

