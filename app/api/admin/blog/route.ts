import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

// Create admin client with service role key for bypassing RLS
const getAdminSupabase = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  console.log('getAdminSupabase called:', {
    hasUrl: !!supabaseUrl,
    hasServiceKey: !!supabaseServiceKey,
    serviceKeyLength: supabaseServiceKey?.length || 0
  });
  
  if (supabaseServiceKey && supabaseUrl) {
    const adminClient = createClient<Database>(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
    console.log('Admin Supabase client created successfully');
    return adminClient;
  }
  
  console.warn('Admin Supabase client: Using fallback (regular client) - Service key or URL missing');
  // Fallback to regular client if service key not available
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
    return process.env.NODE_ENV === 'development';
  }
}

export async function GET(request: NextRequest) {
  try {
    // Use admin client to bypass RLS for admin operations
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      return NextResponse.json({
        posts: [],
        categories: []
      });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || 'all';
    const status = searchParams.get('status') || 'all';

    console.log('GET /api/admin/blog - Using admin client, status filter:', status);

    // Build query for blog posts using admin client to bypass RLS
    let query: any = adminSupabase
      .from('blog_posts')
      .select('*')
      .eq('is_deleted', false);

    // Apply search filter
    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%,excerpt.ilike.%${search}%`);
    }

    // Apply category filter
    if (category !== 'all') {
      query = query.eq('category', category);
    }

    // Apply status filter
    console.log('Filtering by status:', status);
    if (status === 'published') {
      query = query.eq('status', 'published');
      console.log('Applied published filter to query');
    } else if (status === 'draft') {
      query = query.eq('status', 'draft');
      console.log('Applied draft filter to query');
    } else if (status === 'scheduled') {
      query = query.eq('status', 'scheduled');
      console.log('Applied scheduled filter to query');
    } else {
      // status is 'all' - don't filter by status, return all posts
      console.log('No status filter applied - returning all posts (published, draft, scheduled)');
    }

    // Order by created_at
    query = query.order('created_at', { ascending: false });

    // Execute query
    const { data: posts, error: postsError } = await query;
    console.log('Query executed. Posts found:', posts?.length || 0);
    if (posts && posts.length > 0) {
      const statusBreakdown = {
        draft: posts.filter((p: any) => p.status === 'draft').length,
        published: posts.filter((p: any) => p.status === 'published').length,
        scheduled: posts.filter((p: any) => p.status === 'scheduled').length
      };
      console.log('Post status breakdown:', statusBreakdown);
      console.log('Post statuses from DB:', posts.map((p: any) => ({ id: p.id, title: p.title, status: p.status })));
    } else {
      console.log('No posts found in query result');
    }
    
    if (postsError) {
      console.error('Query error:', postsError);
    }

    if (postsError) {
      console.error('Supabase query error:', postsError);
      return NextResponse.json({
        posts: [],
        categories: []
      });
    }

    // Get categories from posts
    const categoryMap = new Map<string, { name: string; count: number }>();
    
    (posts || []).forEach((post: any) => {
      const cat = post.category || 'Technology';
      if (categoryMap.has(cat)) {
        categoryMap.get(cat)!.count++;
      } else {
        categoryMap.set(cat, { name: cat, count: 1 });
      }
    });

    const categories = Array.from(categoryMap.entries()).map(([id, data]) => ({
      id,
      name: data.name,
      slug: data.name.toLowerCase().replace(/\s+/g, '-'),
      description: `${data.name} category`,
      postCount: data.count
    }));

    // Transform posts to match frontend format
    const transformedPosts = await Promise.allSettled(
      (posts || []).map(async (post: any) => {
        let authorName = 'Unknown';
        let authorEmail = '';

        if (post.author_id) {
          try {
            const { data: userProfile, error: profileError } = await adminSupabase
              .from('user_profiles')
              .select('full_name, username, email')
              .eq('id', post.author_id)
              .single();

            if (!profileError && userProfile) {
              const profile = userProfile as any;
              authorName = profile.full_name || profile.username || 'Unknown';
              authorEmail = profile.email || '';
            }
          } catch (err) {
            console.warn(`Failed to fetch author for post ${post.id}:`, err);
          }
        }

        return {
          id: post.id || String(Date.now()),
          title: post.title || 'Untitled',
          slug: post.slug || '',
          content: post.content || '',
          excerpt: post.excerpt || '',
          author: (post.author_name || authorName) || 'Unknown',
          status: post.status || 'draft',
          publishDate: post.published_at ? new Date(post.published_at).toISOString().slice(0, 16) : '',
          publishedAt: post.published_at || null,
          createdAt: post.created_at || null,
          tags: post.tags || [],
          category: post.category || 'Technology',
          featured: post.is_featured || false,
          views: post.views || 0,
          likes: post.likes || 0,
          coverImage: post.cover_image || '',
          featureImage: post.feature_image || '',
          isDeleted: post.is_deleted || false,
          is_deleted: post.is_deleted || false
        };
      })
    );

    // Extract successful results
    const successfulPosts = transformedPosts
      .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
      .map(result => result.value);

    return NextResponse.json({
      posts: successfulPosts,
      categories
    });

  } catch (error) {
    console.error('Admin blog fetch error:', error);
    return NextResponse.json({
      posts: [],
      categories: []
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Use admin client to bypass RLS for admin operations
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { title, content, excerpt, category, tags, author, status, featured, publishDate, coverImage, featureImage } = body;

    console.log('POST /api/admin/blog - Received data:', { title, status, category });
    console.log('Status value:', status, 'Type:', typeof status);

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    // Get current user ID (for RLS policy compliance)
    // If using service role, this will be null but RLS is bypassed
    // If using authenticated client, we need author_id
    let authorId: string | null = null;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      authorId = user?.id || null;
    } catch (error) {
      // If auth fails, continue with null (service role will bypass RLS)
      console.log('Auth check failed, using service role:', error);
    }

    // Create blog post using admin client (bypasses RLS if service role key is set)
    // If service role key is NOT set, it will use regular client and need author_id for RLS policy
    const postStatus = status || 'draft';
    console.log('Post status determined:', postStatus, 'from input:', status);
    
    // If status is published and no publishDate provided, set published_at to now
    const publishedAt = publishDate 
      ? new Date(publishDate).toISOString() 
      : (postStatus === 'published' ? new Date().toISOString() : null);
    
    const insertData = {
      title,
      slug,
      content,
      excerpt: excerpt || '',
      category: category || 'Technology',
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t: string) => t.trim()).filter((t: string) => t) : []),
      author_name: author || '', // Store author name
      status: postStatus,
      is_featured: featured || false,
      published_at: publishedAt,
      cover_image: coverImage || null,
      feature_image: featureImage || null,
      author_id: authorId, // Required for RLS policy if not using service role
      views: 0,
      likes: 0,
      comments_count: 0,
      shares: 0,
      is_deleted: false
    };
    
    console.log('Inserting post with data:', { ...insertData, content: '[content hidden]' });
    console.log('Status being inserted:', insertData.status);
    
    const { data: post, error: createError } = await (adminSupabase as any)
      .from('blog_posts')
      .insert(insertData)
      .select()
      .single();

    if (createError) {
      console.error('Blog post creation error:', createError);
      return NextResponse.json(
        { 
          error: 'Failed to create blog post',
          details: createError.message,
          code: createError.code,
          hint: createError.hint
        },
        { status: 500 }
      );
    }

    if (!post) {
      return NextResponse.json(
        { error: 'Failed to create blog post: No data returned' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      post: {
        id: post.id,
        title: post.title,
        slug: post.slug,
        status: post.status
      }
    });

  } catch (error: any) {
    console.error('Admin blog create error:', error);
    const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
    return NextResponse.json(
      { 
        error: 'Failed to create blog post',
        details: errorMessage,
        type: error?.name || 'Error'
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Use admin client to bypass RLS for admin operations
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      console.error('PATCH: Admin Supabase client not available');
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { postId, action, data } = body;
    
    console.log('PATCH request received:', { postId, action, data });

    if (!postId) {
      console.error('PATCH: Post ID is missing');
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      );
    }

    if (!action) {
      console.error('PATCH: Action is missing');
      return NextResponse.json(
        { error: 'Action is required' },
        { status: 400 }
      );
    }

    // Get the post first
    const { data: post, error: fetchError } = await (adminSupabase as any)
      .from('blog_posts')
      .select('*')
      .eq('id', postId)
      .single();

    if (fetchError) {
      console.error('PATCH: Error fetching post:', fetchError);
      return NextResponse.json(
        { 
          error: 'Post not found',
          details: fetchError.message,
          code: fetchError.code
        },
        { status: 404 }
      );
    }

    if (!post) {
      console.error('PATCH: Post not found for ID:', postId);
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    console.log('PATCH: Current post data:', { 
      id: post.id, 
      status: post.status, 
      published_at: post.published_at 
    });

    const postData = post as any;
    let updateData: any = {};

    switch (action) {
      case 'update':
        if (data.title) {
          updateData.title = data.title;
        }
        // Only update slug if explicitly provided, don't auto-generate from title
        if (data.slug !== undefined && data.slug !== null) {
          // Generate URL-friendly slug from provided slug
          const newSlug = data.slug
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
          if (newSlug && newSlug !== postData.slug) {
            updateData.slug = newSlug;
          }
        }
        if (data.content) updateData.content = data.content;
        if (data.excerpt !== undefined) updateData.excerpt = data.excerpt || '';
        if (data.category !== undefined) updateData.category = data.category || 'Technology';
        if (data.author !== undefined) updateData.author_name = data.author || '';
        if (data.tags) {
          updateData.tags = Array.isArray(data.tags) 
            ? data.tags 
            : (typeof data.tags === 'string' 
              ? data.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t)
              : []);
        }
        if (data.status) {
          updateData.status = data.status;
          // If status is being changed to published and no publishDate provided, set published_at to now
          if (data.status === 'published' && !data.publishDate && !postData.published_at) {
            updateData.published_at = new Date().toISOString();
          }
        }
        if (typeof data.featured === 'boolean') updateData.is_featured = data.featured;
        if (data.publishDate) updateData.published_at = new Date(data.publishDate).toISOString();
        if (data.coverImage !== undefined) updateData.cover_image = data.coverImage || null;
        if (data.featureImage !== undefined) updateData.feature_image = data.featureImage || null;
        
        // Ensure at least one field is being updated
        if (Object.keys(updateData).length === 0) {
          console.warn('PATCH: No update data provided');
          return NextResponse.json(
            { error: 'No update data provided' },
            { status: 400 }
          );
        }
        
        console.log('PATCH: Update data prepared:', Object.keys(updateData));
        break;

      case 'delete':
        updateData.is_deleted = true;
        break;

      case 'publish':
        updateData.status = 'published';
        if (!postData.published_at) {
          updateData.published_at = new Date().toISOString();
        }
        console.log('PATCH: Publishing post:', {
          postId,
          currentStatus: postData.status,
          updateData,
          willSetStatus: updateData.status,
          willSetPublishedAt: updateData.published_at
        });
        break;

      case 'unpublish':
        updateData.status = 'draft';
        break;

      default:
        console.error('PATCH: Invalid action:', action);
        return NextResponse.json(
          { error: 'Invalid action', receivedAction: action },
          { status: 400 }
        );
    }

    console.log('PATCH: Update data to be applied:', updateData);
    console.log('PATCH: Using admin client:', {
      isAdminClient: adminSupabase !== supabase,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY
    });

    // Update the post using admin client (bypasses RLS)
    console.log('PATCH: Executing update query:', {
      table: 'blog_posts',
      postId,
      updateData,
      updateDataKeys: Object.keys(updateData)
    });
    
    const { data: updatedPost, error: updateError } = await (adminSupabase as any)
      .from('blog_posts')
      .update(updateData)
      .eq('id', postId)
      .select()
      .single();
    
    console.log('PATCH: Update result:', {
      hasData: !!updatedPost,
      hasError: !!updateError,
      errorMessage: updateError?.message,
      errorCode: updateError?.code,
      updatedPostStatus: updatedPost?.status,
      updatedPostId: updatedPost?.id
    });

    if (updateError) {
      console.error('PATCH: Supabase update error:', {
        message: updateError.message,
        code: updateError.code,
        hint: updateError.hint,
        details: updateError.details
      });
      return NextResponse.json(
        { 
          error: 'Failed to update post',
          details: updateError.message,
          code: updateError.code,
          hint: updateError.hint
        },
        { status: 500 }
      );
    }

    if (!updatedPost) {
      console.error('PATCH: No data returned from update');
      return NextResponse.json(
        { error: 'Failed to update post: No data returned' },
        { status: 500 }
      );
    }

    console.log('PATCH: Successfully updated post:', {
      id: updatedPost.id,
      status: updatedPost.status,
      published_at: updatedPost.published_at,
      fullPost: JSON.stringify(updatedPost, null, 2)
    });

    // Return the updated post with all fields
    return NextResponse.json({
      success: true,
      post: {
        id: updatedPost.id,
        title: updatedPost.title,
        slug: updatedPost.slug,
        status: updatedPost.status,
        published_at: updatedPost.published_at,
        is_deleted: updatedPost.is_deleted,
        ...updatedPost
      }
    });

  } catch (error: any) {
    console.error('PATCH: Admin blog update error:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name
    });
    return NextResponse.json(
      { 
        error: 'Failed to update post',
        details: error?.message || 'Unknown error',
        type: error?.name || 'Error'
      },
      { status: 500 }
    );
  }
}

