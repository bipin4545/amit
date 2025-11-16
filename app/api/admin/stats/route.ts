import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

// Admin authentication middleware - DISABLED for development
async function requireAdmin(request: NextRequest) {
  return true;
}

// Helper function to return empty stats
function getEmptyStats() {
  return {
    overview: {
      totalUsers: 0,
      totalStories: 0,
      totalBlogPosts: 0,
      activeUsers: 0,
      activeUsersToday: 0,
      newUsersThisWeek: 0,
      totalRevenue: 0,
      totalTransactions: 0
    },
    growth: {
      users: 0,
      stories: 0,
      blogs: 0
    },
    recentActivity: [],
    recentTransactions: []
  };
}

export async function GET(request: NextRequest) {
  try {
    // Check admin access (disabled for now)
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // If supabase is not available, return empty stats
    if (!supabase) {
      return NextResponse.json(getEmptyStats());
    }

    // Get current date and date ranges
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // Start of today
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

    // Helper function to safely execute Supabase queries
    const safeQuery = async (queryFn: () => any, defaultValue: any = null) => {
      try {
        const query = queryFn();
        const result = await query;
        if (result?.error) {
          console.warn('Supabase query error:', result.error.message);
          return defaultValue;
        }
        return result;
      } catch (error: any) {
        console.warn('Query execution error:', error?.message);
        return defaultValue;
      }
    };

    // Fetch stats from Supabase with individual error handling
    const [
      totalUsersResult,
      totalUsersLastMonthResult,
      totalStoriesResult,
      totalStoriesLastMonthResult,
      totalBlogPostsResult,
      totalBlogPostsLastMonthResult,
      activeUsersResult,
      activeUsersTodayResult,
      newUsersThisWeekResult,
      recentTransactionsResult,
      recentUsersResult,
      recentStoriesResult,
      recentBlogPostsResult,
      storiesStatsResult
    ] = await Promise.all([
      // Total users
      safeQuery(() => supabase.from('user_profiles').select('*', { count: 'exact', head: true }), { count: 0 }),

      // Users from last month
      safeQuery(() => supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', lastMonth.toISOString()), { count: 0 }),

      // Total stories
      safeQuery(() => supabase.from('stories').select('*', { count: 'exact', head: true }), { count: 0 }),

      // Stories from last month
      safeQuery(() => supabase.from('stories').select('*', { count: 'exact', head: true }).gte('created_at', lastMonth.toISOString()), { count: 0 }),

      // Stories with views and likes for performance metrics
      safeQuery(() => supabase.from('stories').select('views, likes').eq('is_deleted', false), { data: [] }),

      // Total blog posts
      safeQuery(() => supabase.from('blog_posts').select('*', { count: 'exact', head: true }), { count: 0 }),

      // Blog posts from last month
      safeQuery(() => supabase.from('blog_posts').select('*', { count: 'exact', head: true }).gte('created_at', lastMonth.toISOString()), { count: 0 }),

      // Active users (try last_login, fallback to created_at)
      safeQuery(async () => {
        const result = await supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('last_login', lastWeek.toISOString());
        if (result?.error && result.error.message?.includes('last_login')) {
          return await supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', lastWeek.toISOString());
        }
        return result;
      }, { count: 0 }),

      // Active users today (users who logged in today)
      safeQuery(async () => {
        const result = await supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('last_login', today.toISOString());
        if (result?.error && result.error.message?.includes('last_login')) {
          // If last_login column doesn't exist, try using updated_at as fallback
          return await supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('updated_at', today.toISOString());
        }
        return result;
      }, { count: 0 }),

      // New users this week (users created in the last 7 days)
      safeQuery(() => supabase.from('user_profiles').select('*', { count: 'exact', head: true }).gte('created_at', thisWeek.toISOString()), { count: 0 }),

      // Recent transactions
      safeQuery(() => supabase.from('transactions').select('id, type, amount, credits, status, created_at, user_id').order('created_at', { ascending: false }).limit(10), { data: [] }),

      // Recent users
      safeQuery(() => supabase.from('user_profiles').select('id, username, full_name, email, created_at').order('created_at', { ascending: false }).limit(5), { data: [] }),

      // Recent stories
      safeQuery(() => supabase.from('stories').select('id, title, created_at, user_id').order('created_at', { ascending: false }).limit(5), { data: [] }),

      // Recent blog posts
      safeQuery(() => supabase.from('blog_posts').select('id, title, status, created_at, author_id').order('created_at', { ascending: false }).limit(5), { data: [] })
    ]);

    // Extract counts and data (handle errors gracefully)
    const totalUsers = totalUsersResult?.count || 0;
    const totalUsersLastMonth = totalUsersLastMonthResult?.count || 0;
    const totalStories = totalStoriesResult?.count || 0;
    const totalStoriesLastMonth = totalStoriesLastMonthResult?.count || 0;
    const totalBlogPosts = totalBlogPostsResult?.count || 0;
    const totalBlogPostsLastMonth = totalBlogPostsLastMonthResult?.count || 0;
    const activeUsers = activeUsersResult?.count || 0;
    const activeUsersToday = activeUsersTodayResult?.count || 0;
    const newUsersThisWeek = newUsersThisWeekResult?.count || 0;
    
    const recentTransactions = recentTransactionsResult?.data || [];
    const recentUsers = recentUsersResult?.data || [];
    const recentStories = recentStoriesResult?.data || [];
    const recentBlogPosts = recentBlogPostsResult?.data || [];
    const storiesStats = storiesStatsResult?.data || [];

    // Calculate total views and likes from stories
    const totalStoryViews = Array.isArray(storiesStats) 
      ? storiesStats.reduce((sum: number, story: any) => sum + (Number(story?.views) || 0), 0)
      : 0;
    const totalStoryLikes = Array.isArray(storiesStats)
      ? storiesStats.reduce((sum: number, story: any) => sum + (Number(story?.likes) || 0), 0)
      : 0;
    const avgViewsPerStory = totalStories > 0 && totalStoryViews > 0
      ? Number((totalStoryViews / totalStories).toFixed(1))
      : 0;

    // Calculate growth percentages (safe division)
    const userGrowth = totalUsers > 0 && totalUsersLastMonth > 0 && totalUsers > totalUsersLastMonth
      ? Math.round(((totalUsersLastMonth / (totalUsers - totalUsersLastMonth)) * 100) * 100) / 100
      : 0;

    const storyGrowth = totalStories > 0 && totalStoriesLastMonth > 0 && totalStories > totalStoriesLastMonth
      ? Math.round(((totalStoriesLastMonth / (totalStories - totalStoriesLastMonth)) * 100) * 100) / 100
      : 0;

    const blogGrowth = totalBlogPosts > 0 && totalBlogPostsLastMonth > 0 && totalBlogPosts > totalBlogPostsLastMonth
      ? Math.round(((totalBlogPostsLastMonth / (totalBlogPosts - totalBlogPostsLastMonth)) * 100) * 100) / 100
      : 0;

    // Get revenue stats from transactions
    const completedTransactions = Array.isArray(recentTransactions) 
      ? recentTransactions.filter((t: any) => 
          t?.status === 'completed' && 
          (t?.type === 'credit_purchase' || t?.type === 'subscription')
        )
      : [];

    const totalRevenue = completedTransactions.reduce((sum: number, t: any) => sum + (Number(t?.amount) || 0), 0);
    const totalCreditsSold = Array.isArray(recentTransactions)
      ? recentTransactions.reduce((sum: number, t: any) => sum + (Number(t?.credits) || 0), 0)
      : 0;

    // Combine recent activity
    const activityItems = [
      ...(Array.isArray(recentUsers) ? recentUsers : []).map((user: any) => ({
        type: 'user',
        action: `New user: ${user?.username || user?.full_name || user?.email || 'Unknown'}`,
        time: user?.created_at || new Date().toISOString(),
        details: user?.email || 'No email'
      })),
      ...(Array.isArray(recentStories) ? recentStories : []).map((story: any) => ({
        type: 'story',
        action: `New story: ${story?.title || 'Untitled'}`,
        time: story?.created_at || new Date().toISOString(),
        details: 'by Unknown'
      })),
      ...(Array.isArray(recentBlogPosts) ? recentBlogPosts : []).map((post: any) => ({
        type: 'blog',
        action: `Blog ${post?.status || 'draft'}: ${post?.title || 'Untitled'}`,
        time: post?.created_at || new Date().toISOString(),
        details: 'by Unknown'
      }))
    ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 8)
    .map(item => ({
      ...item,
      time: getRelativeTime(item.time)
    }));

    const stats = {
      overview: {
        totalUsers: totalUsers || 0,
        totalStories: totalStories || 0,
        totalBlogPosts: totalBlogPosts || 0,
        activeUsers: activeUsers || 0,
        activeUsersToday: activeUsersToday || 0,
        newUsersThisWeek: newUsersThisWeek || 0,
        totalRevenue: totalRevenue / 100, // Convert cents to dollars
        totalTransactions: completedTransactions.length,
        totalStoryViews: totalStoryViews || 0,
        totalStoryLikes: totalStoryLikes || 0,
        avgViewsPerStory: avgViewsPerStory || 0
      },
      growth: {
        users: userGrowth,
        stories: storyGrowth,
        blogs: blogGrowth
      },
      recentActivity: activityItems,
      recentTransactions: (Array.isArray(recentTransactions) ? recentTransactions : []).map((t: any) => ({
        id: t?.id || 'unknown',
        type: t?.type || 'unknown',
        amount: Number(t?.amount) || 0,
        credits: Number(t?.credits) || 0,
        status: t?.status || 'pending',
        user: { name: 'Unknown', email: '' },
        createdAt: t?.created_at || new Date().toISOString()
      }))
    };

    return NextResponse.json(stats);

  } catch (error: any) {
    console.error('Admin stats error:', error);
    console.error('Error stack:', error?.stack);
    
    // Always return a valid response, never throw
    return NextResponse.json(getEmptyStats(), { status: 200 });
  }
}

// Helper function to get relative time
function getRelativeTime(date: Date | string): string {
  try {
    const now = new Date();
    const past = new Date(date);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;

    return past.toLocaleDateString();
  } catch {
    return 'Recently';
  }
}
