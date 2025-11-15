import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { User, Story, Transaction } from '@/lib/models';

// Admin authentication middleware
async function requireAdmin(request: NextRequest) {
  // For now, we'll skip authentication in development
  return true;
}

export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Build query
    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (status !== 'all') {
      if (status === 'active') {
        query.isEmailVerified = true;
      } else if (status === 'inactive') {
        query.isEmailVerified = false;
      } else if (status === 'admin') {
        query.role = 'admin';
      }
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get users with pagination
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    // Get additional stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const [storyCount, transactionCount, lastTransaction] = await Promise.all([
          Story.countDocuments({ author: user._id }),
          Transaction.countDocuments({ user: user._id }),
          Transaction.findOne({ user: user._id }).sort({ createdAt: -1 }).lean()
        ]);

        return {
          ...user,
          stats: {
            ...user.stats,
            totalStories: storyCount,
            totalTransactions: transactionCount,
            lastTransaction: lastTransaction?.createdAt || null
          }
        };
      })
    );

    return NextResponse.json({
      users: usersWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Admin users fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { userId, action, data } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    switch (action) {
      case 'toggleStatus':
        user.isEmailVerified = !user.isEmailVerified;
        break;

      case 'changeRole':
        if (data.role && ['user', 'admin'].includes(data.role)) {
          user.role = data.role;
        }
        break;

      case 'updateCredits':
        if (typeof data.credits === 'number') {
          user.credits = Math.max(0, data.credits);
        }
        break;

      case 'updateSubscription':
        if (data.plan && ['free', 'premium', 'vip'].includes(data.plan)) {
          user.subscription.plan = data.plan;
          if (data.expiresAt) {
            user.subscription.expiresAt = new Date(data.expiresAt);
          }
        }
        break;

      case 'delete':
        await User.findByIdAndDelete(userId);
        return NextResponse.json({ success: true, message: 'User deleted successfully' });

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    await user.save();

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        credits: user.credits,
        isEmailVerified: user.isEmailVerified,
        subscription: user.subscription,
        updatedAt: user.updatedAt
      }
    });

  } catch (error) {
    console.error('Admin user update error:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}
