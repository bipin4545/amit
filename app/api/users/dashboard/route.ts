import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import { SUBSCRIPTION_PLANS } from '@/lib/credit-system';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user from session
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

    // Create authenticated Supabase client for RLS policies
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    const authenticatedSupabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Get user profile
    const { data: profile, error: profileError } = await authenticatedSupabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      );
    }

    // Type assertion for profile since we've checked it exists
    const userProfile = profile as any;

    // Get basic story counts first (fast queries)
    const { count: totalStories } = await authenticatedSupabase
      .from('stories')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_deleted', false);

    // Get basic profile data - ensure credits are set properly
    let creditsRemaining = userProfile.credits;
    let subscriptionPlan = userProfile.subscription_plan || 'Free';
    
    // If credits are not set in profile, use subscription default
    if (creditsRemaining === null || creditsRemaining === undefined) {
      const defaultPlan = SUBSCRIPTION_PLANS.find(p => p.name === subscriptionPlan) || SUBSCRIPTION_PLANS[0];
      creditsRemaining = defaultPlan.credits;
    }
    
    let daysActive = Math.floor((Date.now() - new Date(userProfile.created_at).getTime()) / (1000 * 60 * 60 * 24));

    // Initialize stats with basic data
    let stats = {
      totalStories: totalStories || 0,
      creditsRemaining,
      subscriptionPlan,
      storiesThisMonth: 0,
      avgRating: 0,
      totalViews: 0,
      daysActive,
      followers: 0,
      following: 0,
      totalLikes: 0
    };

    // Try to get additional stats, but don't fail if they take too long
    try {
      const thisMonthStart = new Date();
      thisMonthStart.setDate(1);
      thisMonthStart.setHours(0, 0, 0, 0);
      
      const { count: storiesThisMonth } = await authenticatedSupabase
        .from('stories')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .gte('created_at', thisMonthStart.toISOString());

      // Get story stats (limit to avoid large datasets)
      const { data: storyStats } = await authenticatedSupabase
        .from('stories')
        .select('views, likes, rating')
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .limit(100); // Limit to prevent timeout on large datasets

      const storyStatsData = storyStats as any[] || [];
      const totalViews = storyStatsData?.reduce((sum, s) => sum + (s.views || 0), 0) || 0;
      const totalLikes = storyStatsData?.reduce((sum, s) => sum + (s.likes || 0), 0) || 0;
      
      const ratings = storyStatsData?.filter((s: any) => s.rating && s.rating > 0).map((s: any) => s.rating) || [];
      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length 
        : 0;

      stats = {
        ...stats,
        storiesThisMonth: storiesThisMonth || 0,
        totalViews,
        totalLikes,
        avgRating: Math.round(avgRating * 10) / 10
      };

    } catch (statsError) {
      console.log('Could not fetch detailed stats, using basic data:', statsError);
      // Continue with basic stats
    }

    // Try to get follower counts (separate try-catch to avoid failing the whole request)
    try {
      const [followersResult, followingResult] = await Promise.all([
        authenticatedSupabase
          .from('follows')
          .select('*', { count: 'exact', head: true })
          .eq('following_id', user.id),
        authenticatedSupabase
          .from('follows')
          .select('*', { count: 'exact', head: true })
          .eq('follower_id', user.id)
      ]);
      
      stats.followers = followersResult.count || 0;
      stats.following = followingResult.count || 0;
    } catch (followError) {
      console.log('Follows table not available, skipping follower counts');
      // Followers remain 0
    }

    // Get recent stories (limit to 3 for faster loading)
    const { data: recentStories } = await authenticatedSupabase
      .from('stories')
      .select('id, title, created_at, views, likes, status, rating')
      .eq('user_id', user.id)
      .eq('is_deleted', false)
      .order('created_at', { ascending: false })
      .limit(3);

    // Format recent stories
    const recentStoriesData = recentStories as any[] || [];
    const formattedRecentStories = recentStoriesData.map(story => ({
      id: story.id,
      title: story.title,
      createdAt: story.created_at,
      views: story.views || 0,
      likes: story.likes || 0,
      rating: story.rating || 0,
      status: story.status || 'draft'
    }));

    return NextResponse.json({
      stats: {
        totalStories: stats.totalStories,
        creditsRemaining: stats.creditsRemaining,
        subscriptionPlan: stats.subscriptionPlan,
        storiesThisMonth: stats.storiesThisMonth,
        avgRating: stats.avgRating,
        totalViews: stats.totalViews,
        daysActive: stats.daysActive,
        followers: stats.followers,
        following: stats.following,
        totalLikes: stats.totalLikes
      },
      recentStories: formattedRecentStories,
      profile: {
        name: userProfile.full_name || userProfile.username || user.email?.split('@')[0] || 'User',
        email: user.email,
        credits: userProfile.credits || 0,
        subscriptionPlan: userProfile.subscription_plan || 'Free'
      }
    });

  } catch (error: any) {
    console.error('Get dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}

