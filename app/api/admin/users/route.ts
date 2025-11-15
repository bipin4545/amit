import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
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
  
  return supabase;
};

// Helper to check admin access
async function isAdmin(userId: string): Promise<boolean> {
  try {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', userId)
      .single();

    return (profile as any)?.role === 'admin';
  } catch (error) {
    console.error('Admin check error:', error);
    return false;
  }
}

// For development, allow bypassing auth
async function requireAdmin(request: NextRequest): Promise<boolean> {
  try {
    // In development, allow access without auth
    if (process.env.NODE_ENV === 'development') {
      return true;
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return false;
    }
    
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return false;
    }

    return await isAdmin(user.id);
  } catch (error) {
    console.error('Admin authentication error:', error);
    // In development, allow access on error
    return process.env.NODE_ENV === 'development';
  }
}

export async function GET(request: NextRequest) {
  try {
    // For now, allow access in development
    // In production, uncomment this:
    // if (!(await requireAdmin(request))) {
    //   return NextResponse.json(
    //     { error: 'Admin access required' },
    //     { status: 403 }
    //   );
    // }

    // Use admin client to bypass RLS
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      console.error('Admin users API: Supabase client not available');
      return NextResponse.json({
        users: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          pages: 0,
          hasNext: false,
          hasPrev: false
        }
      });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    console.log('Admin users API: Fetching users with params:', { page, limit, search, status });

    // Build Supabase query using admin client (bypasses RLS)
    let query: any = (adminSupabase as any)
      .from('user_profiles')
      .select('*', { count: 'exact' });

    // Apply search filter
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,username.ilike.%${search}%`);
    }

    // Apply status filter
    if (status === 'active') {
      query = query.eq('is_email_verified', true);
    } else if (status === 'inactive') {
      query = query.eq('is_email_verified', false);
    } else if (status === 'admin') {
      query = query.eq('role', 'admin');
    }

    // Apply sorting
    const sortColumn = sortBy === 'createdAt' ? 'created_at' :
                       sortBy === 'updatedAt' ? 'updated_at' :
                       sortBy === 'name' ? 'full_name' : 'created_at';
    query = query.order(sortColumn, { ascending: sortOrder === 'asc' });

    // Apply pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    // Execute query
    const { data: users, error, count } = await query;

    console.log('Admin users API: Query result:', {
      usersCount: users?.length || 0,
      totalCount: count,
      hasError: !!error,
      errorMessage: error?.message,
      sampleUser: users?.[0] ? {
        id: users[0].id,
        name: users[0].full_name || users[0].username,
        email: users[0].email,
        credits: users[0].credits
      } : null
    });

    if (error) {
      console.error('Admin users API: Supabase query error:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      return NextResponse.json({
        users: [],
        pagination: {
          page,
          limit,
          total: 0,
          pages: 0,
          hasNext: false,
          hasPrev: false
        },
        error: error.message
      });
    }

    if (!users || users.length === 0) {
      console.log('Admin users API: No users found in database');
    }

    // Get additional stats for each user
    const usersWithStats = await Promise.allSettled(
      (users || []).map(async (user: any) => {
        console.log('Processing user:', { id: user.id, name: user.full_name || user.username, email: user.email });
        
        // Initialize stats with defaults
        let storyCount = 0;
        let transactionCount = 0;
        let lastTransaction = null;

        // Get story count using admin client with error handling
        try {
          const { count, error: storyError } = await (adminSupabase as any)
          .from('stories')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_deleted', false);

          if (!storyError && count !== null && count !== undefined) {
            storyCount = count;
          } else if (storyError) {
            console.warn(`Failed to get story count for user ${user.id}:`, storyError);
          }
        } catch (err) {
          console.warn(`Error fetching story count for user ${user.id}:`, err);
        }

        // Get transaction count using admin client with error handling
        try {
          const { count, error: transactionError } = await (adminSupabase as any)
          .from('transactions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

          if (!transactionError && count !== null && count !== undefined) {
            transactionCount = count;
          } else if (transactionError) {
            console.warn(`Failed to get transaction count for user ${user.id}:`, transactionError);
          }
        } catch (err) {
          console.warn(`Error fetching transaction count for user ${user.id}:`, err);
        }

        // Get last transaction using admin client with error handling
        try {
          const { data, error: lastTransError } = await (adminSupabase as any)
          .from('transactions')
          .select('created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
            .single();
          
          if (!lastTransError && data) {
            lastTransaction = data;
          }
        } catch (err) {
          // No transactions found or error - this is expected for users with no transactions
        }

        // Get email from auth.users if not in user_profiles
        let userEmail = user.email;
        if (!userEmail) {
          try {
            const { data: authUser } = await (adminSupabase as any).auth.admin.getUserById(user.id);
            userEmail = authUser?.user?.email || '';
          } catch (err) {
            console.warn(`Failed to fetch email for user ${user.id}:`, err);
          }
        }

        return {
          _id: user.id,
          name: user.full_name || user.username || 'Unknown',
          email: userEmail || '',
          role: user.role || 'user',
          credits: user.credits || 0,
          isEmailVerified: user.is_email_verified || false,
          subscription: {
            plan: user.subscription_plan || 'free',
            expiresAt: user.subscription_expires_at || null
          },
          stats: {
            totalStories: storyCount,
            totalTransactions: transactionCount,
            lastTransaction: lastTransaction?.created_at || null
          },
          createdAt: user.created_at,
          updatedAt: user.updated_at
        };
      })
    );

    // Extract successful results
    const successfulUsers = usersWithStats
      .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
      .map(result => result.value);

    // Log failed results
    const failedResults = usersWithStats.filter(result => result.status === 'rejected');
    if (failedResults.length > 0) {
      console.error('Admin users API: Some users failed to process:', failedResults.length);
      failedResults.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`Failed user ${index}:`, result.reason);
        }
      });
    }

    const total = count || 0;
    const pages = Math.ceil(total / limit);

    console.log('Admin users API: Returning users:', {
      successfulCount: successfulUsers.length,
      totalCount: total,
      failedCount: failedResults.length
    });

    return NextResponse.json({
      users: successfulUsers,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Admin users fetch error:', error);
    // Return empty result instead of error to prevent 500
    return NextResponse.json({
      users: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        pages: 0,
        hasNext: false,
        hasPrev: false
      }
    });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // For now, allow access in development
    // In production, uncomment this:
    // if (!(await requireAdmin(request))) {
    //   return NextResponse.json(
    //     { error: 'Admin access required' },
    //     { status: 403 }
    //   );
    // }

    // Use admin client to bypass RLS
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const { userId, action, data } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get the user first using admin client
    const { data: user, error: fetchError } = await (adminSupabase as any)
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (fetchError || !user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const userData = user as any;
    let updateData: any = {};

    switch (action) {
      case 'toggleStatus':
        updateData.is_email_verified = !userData.is_email_verified;
        break;

      case 'changeRole':
        if (data.role === 'delete') {
          const { error: deleteError } = await (adminSupabase as any)
            .from('user_profiles')
            .delete()
            .eq('id', userId);

          if (deleteError) {
            return NextResponse.json(
              { error: 'Failed to delete user' },
              { status: 500 }
            );
          }

          return NextResponse.json({ success: true, message: 'User deleted successfully' });
        } else if (data.role && ['user', 'admin'].includes(data.role)) {
          updateData.role = data.role;
        }
        break;

      case 'updateCredits':
        if (typeof data.credits === 'number') {
          updateData.credits = Math.max(0, data.credits);
        }
        break;

      case 'updateSubscription':
        if (data.plan && ['free', 'premium', 'vip'].includes(data.plan)) {
          updateData.subscription_plan = data.plan;
          if (data.expiresAt) {
            updateData.subscription_expires_at = new Date(data.expiresAt).toISOString();
          } else {
            updateData.subscription_expires_at = null;
          }
        }
        break;

      case 'delete':
        const { error: deleteError } = await (adminSupabase as any)
          .from('user_profiles')
          .delete()
          .eq('id', userId);

        if (deleteError) {
          return NextResponse.json(
            { error: 'Failed to delete user' },
            { status: 500 }
          );
        }

        return NextResponse.json({ success: true, message: 'User deleted successfully' });

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    // Update the user using admin client
    const { data: updatedUser, error: updateError } = await (adminSupabase as any)
      .from('user_profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (updateError || !updatedUser) {
      return NextResponse.json(
        { error: 'Failed to update user' },
        { status: 500 }
      );
    }

    // Get email from auth.users if not in user_profiles
    let userEmail = updatedUser.email;
    if (!userEmail) {
      try {
        const { data: authUser } = await (adminSupabase as any).auth.admin.getUserById(userId);
        userEmail = authUser?.user?.email || '';
      } catch (err) {
        console.warn(`Failed to fetch email for user ${userId}:`, err);
      }
    }

    const updated = updatedUser as any;
    return NextResponse.json({
      success: true,
      user: {
        _id: updated.id,
        name: updated.full_name || updated.username || 'Unknown',
        email: userEmail || '',
        role: updated.role || 'user',
        credits: updated.credits || 0,
        isEmailVerified: updated.is_email_verified || false,
        subscription: {
          plan: updated.subscription_plan || 'free',
          expiresAt: updated.subscription_expires_at || null
        },
        updatedAt: updated.updated_at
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
