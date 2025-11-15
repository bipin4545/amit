import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { User, Story, BlogPost, Transaction } from '@/lib/models';

// Admin authentication middleware
async function requireAdmin(request: NextRequest) {
  // For now, we'll skip authentication in development
  // In production, check for admin session/token
  return true;
}

export async function GET(request: NextRequest) {
  try {
    // Check admin access
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    // Get current date and date ranges
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Fetch all stats in parallel for better performance
    const [
      totalUsers,
      totalUsersLastMonth,
      totalStories,
      totalStoriesLastMonth,
      totalBlogPosts,
      totalBlogPostsLastMonth,
      activeUsers,
      recentTransactions,
      recentUsers,
      recentStories,
      recentActivity
    ] = await Promise.all([
      // Total users
      User.countDocuments(),

      // Users from last month
      User.countDocuments({ createdAt: { $gte: lastMonth } }),

      // Total stories
      Story.countDocuments(),

      // Stories from last month
      Story.countDocuments({ createdAt: { $gte: lastMonth } }),

      // Total blog posts
      BlogPost.countDocuments(),

      // Blog posts from last month
      BlogPost.countDocuments({ createdAt: { $gte: lastMonth } }),

      // Active users (logged in within last week)
      User.countDocuments({ 'stats.lastLogin': { $gte: lastWeek } }),

      // Recent transactions (last 10)
      Transaction.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),

      // Recent users (last 5)
      User.find()
        .select('name email createdAt stats')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Recent stories (last 5)
      Story.find()
        .populate('author', 'name')
        .select('title createdAt stats')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Recent blog posts (last 5)
      BlogPost.find()
        .populate('author', 'name')
        .select('title status createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    // Calculate growth percentages
    const userGrowth = totalUsersLastMonth > 0
      ? ((totalUsers / (totalUsers - totalUsersLastMonth)) * 100 - 100)
      : 0;

    const storyGrowth = totalStoriesLastMonth > 0
      ? ((totalStories / (totalStories - totalStoriesLastMonth)) * 100 - 100)
      : 0;

    const blogGrowth = totalBlogPostsLastMonth > 0
      ? ((totalBlogPosts / (totalBlogPosts - totalBlogPostsLastMonth)) * 100 - 100)
      : 0;

    // Combine recent activity from different sources
    const activityItems = [
      ...recentUsers.map(user => ({
        type: 'user',
        action: `New user: ${user.name}`,
        time: user.createdAt,
        details: user.email
      })),
      ...recentStories.map(story => ({
        type: 'story',
        action: `New story: ${story.title}`,
        time: story.createdAt,
        details: `by ${story.author?.name || 'Unknown'}`
      })),
      ...recentActivity.map(post => ({
        type: 'blog',
        action: `Blog ${post.status}: ${post.title}`,
        time: post.createdAt,
        details: `by ${post.author?.name || 'Unknown'}`
      }))
    ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 8)
    .map(item => ({
      ...item,
      time: getRelativeTime(item.time)
    }));

    // Revenue stats from transactions
    const revenueStats = await Transaction.aggregate([
      {
        $match: {
          status: 'completed',
          type: { $in: ['credit_purchase', 'subscription'] }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
          totalTransactions: { $sum: 1 },
          creditsSold: { $sum: '$credits' }
        }
      }
    ]);

    const stats = {
      overview: {
        totalUsers,
        totalStories,
        totalBlogPosts,
        activeUsers,
        totalRevenue: revenueStats[0]?.totalRevenue || 0,
        totalTransactions: revenueStats[0]?.totalTransactions || 0
      },
      growth: {
        users: Math.round(userGrowth * 100) / 100,
        stories: Math.round(storyGrowth * 100) / 100,
        blogs: Math.round(blogGrowth * 100) / 100
      },
      recentActivity: activityItems,
      recentTransactions: recentTransactions.map(t => ({
        id: t._id,
        type: t.type,
        amount: t.amount,
        credits: t.credits,
        status: t.status,
        user: t.user,
        createdAt: t.createdAt
      }))
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin statistics' },
      { status: 500 }
    );
  }
}

// Helper function to get relative time
function getRelativeTime(date: Date | string): string {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;

  return past.toLocaleDateString();
}
