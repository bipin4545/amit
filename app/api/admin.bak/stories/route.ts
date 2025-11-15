import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { Story, User } from '@/lib/models';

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
    const author = searchParams.get('author') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Build query
    const query: any = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    if (status !== 'all') {
      if (status === 'published') {
        query.isPublic = true;
      } else if (status === 'draft') {
        query.isPublic = false;
      } else if (status === 'deleted') {
        query.isDeleted = true;
      }
    }

    if (author) {
      const authorUser = await User.findOne({
        $or: [
          { name: { $regex: author, $options: 'i' } },
          { email: { $regex: author, $options: 'i' } }
        ]
      });
      if (authorUser) {
        query.author = authorUser._id;
      }
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Get stories with pagination
    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      Story.find(query)
        .populate('author', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Story.countDocuments(query)
    ]);

    return NextResponse.json({
      stories,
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
    console.error('Admin stories fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stories' },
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

    const { storyId, action, data } = await request.json();

    if (!storyId) {
      return NextResponse.json(
        { error: 'Story ID is required' },
        { status: 400 }
      );
    }

    const story = await Story.findById(storyId);
    if (!story) {
      return NextResponse.json(
        { error: 'Story not found' },
        { status: 404 }
      );
    }

    switch (action) {
      case 'toggleVisibility':
        story.isPublic = !story.isPublic;
        break;

      case 'updateTitle':
        if (data.title && data.title.trim()) {
          story.title = data.title.trim();
        }
        break;

      case 'updateContent':
        if (data.content && data.content.trim()) {
          story.content = data.content.trim();
        }
        break;

      case 'addTags':
        if (Array.isArray(data.tags)) {
          story.tags = [...new Set([...story.tags, ...data.tags])];
        }
        break;

      case 'removeTag':
        if (data.tag) {
          story.tags = story.tags.filter(tag => tag !== data.tag);
        }
        break;

      case 'delete':
        story.isDeleted = true;
        break;

      case 'restore':
        story.isDeleted = false;
        break;

      case 'permanentDelete':
        await Story.findByIdAndDelete(storyId);
        return NextResponse.json({ success: true, message: 'Story permanently deleted' });

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    await story.save();

    return NextResponse.json({
      success: true,
      story: {
        _id: story._id,
        title: story.title,
        isPublic: story.isPublic,
        isDeleted: story.isDeleted,
        tags: story.tags,
        updatedAt: story.updatedAt
      }
    });

  } catch (error) {
    console.error('Admin story update error:', error);
    return NextResponse.json(
      { error: 'Failed to update story' },
      { status: 500 }
    );
  }
}
