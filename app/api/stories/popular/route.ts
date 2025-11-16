import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({
        stories: [],
        error: 'Database not available'
      });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '6');

    // Fetch popular stories from Supabase
    // Order by views and likes, only published and non-deleted stories
    // Show all public stories, even with 0 views (prioritize by views/likes if available)
    const { data: stories, error } = await supabase
      .from('stories')
      .select('id, title, content, views, likes, created_at, user_id, tags, categories, cover_image, slug')
      .eq('is_public', true)
      .eq('is_deleted', false)
      .order('views', { ascending: false })
      .order('likes', { ascending: false })
      .order('created_at', { ascending: false }) // Fallback to newest if no views/likes
      .limit(limit);

    if (error) {
      console.error('Supabase query error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return NextResponse.json({
        stories: [],
        error: 'Failed to fetch stories',
        errorDetails: error.message
      });
    }

    // Log if no stories found
    if (!stories || stories.length === 0) {
      console.log('No popular stories found in database.');
      console.log('Checking database for stories...');
      
      // Debug: Check total stories count
      const { count: totalCount } = await supabase
        .from('stories')
        .select('*', { count: 'exact', head: true });
      
      const { count: publicCount } = await supabase
        .from('stories')
        .select('*', { count: 'exact', head: true })
        .eq('is_public', true)
        .eq('is_deleted', false);
      
      console.log(`Total stories in database: ${totalCount || 0}`);
      console.log(`Public, non-deleted stories: ${publicCount || 0}`);
      console.log('Make sure you have published stories with is_public=true and is_deleted=false');
    } else {
      console.log(`Found ${stories.length} popular stories from database`);
      // Log actual database values for debugging
      stories.forEach((story: any, index: number) => {
        console.log(`  ${index + 1}. "${story.title}": cover_image="${story.cover_image || 'NULL'}", is_public=${story.is_public}, status="${story.status}"`);
      });
    }

    // Transform stories to match frontend format
    const transformedStories = await Promise.allSettled(
      (stories || []).map(async (story: any) => {
        let authorName = 'Anonymous';
        
        // Fetch author info if user_id exists
        if (story.user_id) {
          try {
            const { data: userProfile } = await supabase
              .from('user_profiles')
              .select('full_name, username')
              .eq('id', story.user_id)
              .single();

            if (userProfile) {
              authorName = (userProfile as any).full_name || (userProfile as any).username || 'Anonymous';
            }
          } catch (err) {
            // Silently fail and use default
            console.warn(`Failed to fetch author for story ${story.id}:`, err);
          }
        }

        // Get actual views and likes from database
        const viewsCount = Number(story.views) || 0;
        const likesCount = Number(story.likes) || 0;

        // Calculate realistic rating based on engagement
        // Rating formula: Base 3.5 + engagement bonus (max 5.0)
        // Engagement = (likes/views ratio) + (total engagement bonus)
        let rating = 3.5; // Base rating
        
        if (viewsCount > 0) {
          // Like-to-view ratio (0 to 1, typically 0.01 to 0.1 for good content)
          const likeRatio = Math.min(1, likesCount / viewsCount);
          
          // Engagement bonus based on ratio
          const engagementBonus = likeRatio * 1.0; // Max 1.0 bonus
          
          // Volume bonus (more views = slight bonus, max 0.5)
          const volumeBonus = Math.min(0.5, Math.log10(viewsCount + 1) / 10);
          
          rating = 3.5 + engagementBonus + volumeBonus;
          rating = Math.min(5.0, Math.max(3.0, rating)); // Clamp between 3.0 and 5.0
        } else {
          // No views yet - default to 3.5 (neutral)
          rating = 3.5;
        }

        // Round to 1 decimal place
        rating = Math.round(rating * 10) / 10;

        // Format views - show actual number from database
        const formattedViews = viewsCount >= 1000000
          ? `${(viewsCount / 1000000).toFixed(1)}M`
          : viewsCount >= 1000
          ? `${(viewsCount / 1000).toFixed(1)}k`
          : viewsCount.toString();

        // Log actual values for debugging (only in development)
        if (process.env.NODE_ENV === 'development') {
          console.log(`Story "${story.title}": views=${viewsCount}, likes=${likesCount}, calculated_rating=${rating}`);
        }

        // Get preview from content (first 150 characters)
        const preview = story.content 
          ? story.content.substring(0, 150).replace(/\n/g, ' ') + '...'
          : 'An engaging story that will captivate you...';

        // Use cover_image from database if available, otherwise use the same fallback as other sections
        const image = story.cover_image || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center";

        return {
          id: story.id,
          title: story.title || 'Untitled Story',
          slug: story.slug, // Add slug for SEO-friendly URLs
          views: formattedViews,
          viewsCount: viewsCount,
          rating: rating, // Already rounded above
          image: image,
          content: preview,
          author: authorName,
          likes: likesCount, // Use actual likes count
          createdAt: story.created_at
        };
      })
    );

    // Extract successful results
    const successfulStories = transformedStories
      .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
      .map(result => result.value);

    console.log(`✅ Returning ${successfulStories.length} stories with cover images:`);
    successfulStories.forEach((story, index) => {
      console.log(`  ${index + 1}. "${story.title}": image="${story.image}"`);
    });

    return NextResponse.json({
      stories: successfulStories,
      success: true
    });

  } catch (error: any) {
    console.error('Popular stories fetch error:', error);
    return NextResponse.json({
      stories: [],
      error: 'Failed to fetch popular stories'
    });
  }
}

