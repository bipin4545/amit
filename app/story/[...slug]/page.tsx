'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import CommentSection from '@/components/CommentSection';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Eye, Heart, Share2, Facebook, Twitter, MessageCircle, Copy, Mail, UserPlus, Bookmark, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { safeParseJSON, safeSetJSON } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import { generateSlugSearchConditions } from '../../../lib/slug-utils';

const StoryReader = () => {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug.join('/') : params.slug as string;
  const router = useRouter();
  const [story, setStory] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  let currentUser: any = null;

  useEffect(() => {
    const loadStory = async () => {
      // Set loading immediately
      setLoading(true);
      
      try {
        if (!slug || slug.trim() === '') {
          console.log('Invalid slug provided');
          setLoading(false);
          return;
        }
        
        let foundStory = null;

        // 1. Try Supabase database first with timeout
        try {
          console.log('🔍 Searching for story with slug/id:', slug);
          
          // Create a timeout promise
          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Query timeout after 5 seconds')), 5000);
          });

          // Get current user to check if they own the story (with timeout)
          currentUser = null;
          let userAuthError = null;
          
          try {
            const userPromise = supabase.auth.getUser();
            const userResult = await Promise.race([
              userPromise,
              timeoutPromise
            ]) as any;
            currentUser = userResult?.data?.user || null;
            userAuthError = userResult?.error || null;
          } catch (authTimeoutError) {
            console.log('⚠️ Auth check timed out, continuing without user');
          }
          
          if (userAuthError) {
            console.log('⚠️ Auth error (non-critical):', userAuthError.message);
          }
          console.log('👤 User:', currentUser ? currentUser.id : 'Not logged in');
          
          // Get slug conditions for flexible matching
          const slugConditions = generateSlugSearchConditions(slug);

          // First, try to get published public stories
          // Use authenticated client if user is logged in, otherwise use public client
          let data = null;
          let error = null;
          
          try {
            // Use authenticated client if user is logged in, otherwise use public client
            let queryClient = supabase;
            if (currentUser) {
              try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session) {
                  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
                  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
                  
                  queryClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
                    global: {
                      headers: {
                        Authorization: `Bearer ${session.access_token}`,
                      },
                    },
                    auth: {
                      persistSession: false,
                      autoRefreshToken: false,
                    },
                  });
                  console.log('✅ Using authenticated client for query');
                }
              } catch (sessionError) {
                console.log('⚠️ Could not get session, using public client:', sessionError);
              }
            }

            // Query for published stories - SIMPLIFIED APPROACH
            // First try: exact slug match with is_public=true AND status='published'
            let query = queryClient
              .from('stories')
              .select(`
                id,
                title,
                content,
                excerpt,
                slug,
                views,
                likes,
                categories,
                tags,
                is_public,
                status,
                user_id,
                cover_image,
                created_at
              `)
              .eq('is_deleted', false)
              .eq('is_public', true)
              .eq('status', 'published')
              .eq('slug', slug)
              .order('created_at', { ascending: false })
              .limit(1);

            const queryPromise = query;
            
            let queryResult = await Promise.race([
              queryPromise,
              timeoutPromise
            ]) as any;
            
            // Handle array result - take first item (most recent)
            if (queryResult?.data && Array.isArray(queryResult.data) && queryResult.data.length > 0) {
              data = queryResult.data[0];
              error = null;
            } else if (queryResult?.error) {
              data = null;
              error = queryResult.error;
            } else {
              data = null;
              error = { message: 'No published story found' };
            }
            
            console.log('📊 Query 1 result:', { 
              found: !!data, 
              error: error?.message,
              storyId: data?.id 
            });

            // Final check: ensure story is actually public/published
            if (data && !data.is_public && data.status !== 'published') {
              console.log('⚠️ Story found but not published/public:', { 
                is_public: data.is_public, 
                status: data.status 
              });
              data = null;
            }
          } catch (queryTimeoutError) {
            console.log('⚠️ Query timed out after 5 seconds');
            error = { message: 'Query timeout' };
          }

          console.log('📊 Query 1 result:', { 
            found: !!data, 
            error: error?.message,
            storyId: data?.id 
          });

          // If not found and user is logged in, try to get their own story (even if draft)
          // This allows users to view their own stories even if not published
          if ((error || !data) && currentUser) {
            try {
              console.log('🔍 Published story not found, trying user\'s own stories...');
              
              // Use authenticated client for user's own stories
              let userQueryClient = supabase;
              try {
                const { data: { session } } = await supabase.auth.getSession();
                if (session) {
                  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
                  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
                  
                  userQueryClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
                    global: {
                      headers: {
                        Authorization: `Bearer ${session.access_token}`,
                      },
                    },
                    auth: {
                      persistSession: false,
                      autoRefreshToken: false,
                    },
                  });
                }
              } catch (sessionError) {
                console.log('⚠️ Could not get session for user query, using public client');
              }
              
              const userQuery = userQueryClient
                .from('stories')
                .select(`
                  id,
                  title,
                  content,
                  excerpt,
                  slug,
                  views,
                  likes,
                  categories,
                  tags,
                  is_public,
                  status,
                  user_id,
                  cover_image,
                  created_at
                `)
                .eq('user_id', currentUser.id)
                .eq('is_deleted', false)
                .eq('slug', slug)
                .order('created_at', { ascending: false })
                .limit(1);
              const userQueryPromise = userQuery;
              
              const userResult = await Promise.race([
                userQueryPromise,
                timeoutPromise
              ]) as any;
              
              // Handle array result - take first item (most recent)
              let userStory = null;
              let userError = null;
              
              if (userResult?.data && Array.isArray(userResult.data) && userResult.data.length > 0) {
                userStory = userResult.data[0];
                userError = null;
              } else if (userResult?.error) {
                userStory = null;
                userError = userResult.error;
              }
              
              console.log('📊 Query 2 (user story) result:', { 
                found: !!userStory, 
                error: userError?.message,
                storyId: userStory?.id,
                is_public: userStory?.is_public,
                status: userStory?.status
              });
              
              if (userStory && !userError) {
                data = userStory;
                error = null;
                console.log('✅ Found user\'s own story:', {
                  id: userStory.id,
                  title: userStory.title,
                  is_public: userStory.is_public,
                  status: userStory.status,
                  slug: userStory.slug
                });
              }
            } catch (userQueryError: any) {
              console.log('⚠️ User story query failed or timed out:', userQueryError?.message || userQueryError);
            }
          }

          // If we found a story, get author info separately
          if (data && !error) {
            console.log('✅ Story found in database:', data.id);
            
            // Get author info separately to avoid join issues
            let authorName = 'Anonymous';
            let authorAvatar = null;
            
            if (data.user_id) {
              try {
                const { data: profile } = await supabase
                  .from('user_profiles')
                  .select('username, full_name, avatar_url')
                  .eq('id', data.user_id)
                  .maybeSingle();
                
                if (profile) {
                  const profileData = profile as { username?: string; full_name?: string; avatar_url?: string };
                  authorName = profileData.username || profileData.full_name || 'Anonymous';
                  authorAvatar = profileData.avatar_url;
                }
              } catch (profileError) {
                console.log('⚠️ Could not fetch author profile (non-critical):', profileError);
              }
            }

            // Transform Supabase data to match expected format
            foundStory = {
              id: data.id,
              title: data.title,
              content: data.content,
              author: authorName,
              views: data.views || 0,
              likes: data.likes || 0,
              coverImage: data.cover_image || "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=400&fit=crop",
              category: data.categories?.[0] || 'Romance',
              tags: data.tags || [],
              slug: data.slug,
              createdAt: data.created_at
            };
            
            console.log('✅ Story transformed successfully');
          } else {
            console.log('❌ Story not found in database. Error:', error?.message || 'No data returned');
          }
        } catch (dbError: any) {
          console.error('❌ Supabase error or timeout:', {
            message: dbError?.message,
            code: dbError?.code,
            details: dbError?.details,
            hint: dbError?.hint
          });
          // Continue to try localStorage
        }

        // 2. If not in Supabase, try localStorage immediately
        if (!foundStory) {
          console.log('🔍 Trying localStorage...');
          try {
            const publishedStories = safeParseJSON<any[]>('publishedStories', []);
            const { findStoryByFlexibleSlug } = await import('../../../lib/slug-utils');
            foundStory = findStoryByFlexibleSlug(publishedStories, slug);
            if (foundStory) {
              console.log('✅ Found story in localStorage');
            }
          } catch (localError) {
            console.log('⚠️ localStorage error:', localError);
          }
        }

        // 3. If still not found, try demo stories
        if (!foundStory) {
          const savedStories = [
            {
              id: 1,
              title: "The CEO's Secret Desire",
              author: "Anonymous",
              createdAt: "2024-01-20",
              views: 1245,
              likes: 89,
              coverImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=96&h=192&fit=crop&crop=center",
              preview: "When ambitious marketing director Sarah meets the mysterious new CEO...",
              expanded: false,
              content: "The elevator stopped on the thirty-eighth floor, and in walked a man who commanded attention without saying a word. Tall, with dark hair that looked like he'd run his fingers through it, and eyes the color of storm clouds, he was undeniably magnetic. His tailored suit fit him perfectly, speaking of power and success.\n\n'Going up?' he asked, his voice a low rumble that sent shivers down Sarah's spine.\n\nShe nodded, suddenly finding it difficult to speak. There was something familiar about him, but she couldn't place where she might have seen him before."
            },
            {
              id: 2,
              title: "Midnight in Paris",
              author: "RomanceWriter",
              createdAt: "2024-01-18",
              views: 892,
              likes: 67,
              coverImage: "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=96&h=192&fit=crop&crop=center",
              preview: "A chance encounter in the City of Love leads to an unforgettable night...",
              expanded: false,
              content: "The streets of Paris glowed under the soft light of vintage street lamps. Emma walked alone, her heels clicking against the cobblestones as she made her way back to her hotel. The wine from dinner had left her feeling bold, adventurous in a way she'd never felt before.\n\nThat's when she saw him – a figure silhouetted against the glow of a café window, sketching the night scene with practiced strokes. Something about the way he moved, the concentration on his face, drew her closer."
            },
            {
              id: 3,
              title: "The Forbidden Professor",
              author: "Anonymous",
              createdAt: "2024-01-15",
              views: 2103,
              likes: 156,
              coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=96&h=192&fit=crop&crop=center",
              preview: "Graduate student Emma never expected her thesis advisor to be so...",
              expanded: false,
              content: "Professor James Harrison was everything Emma had heard and more. Brilliant, demanding, and undeniably attractive in a way that made focusing on her research nearly impossible. The late nights in his office, working on his thesis, had become both a blessing and a curse.\n\n'You're distracted tonight,' he observed, looking up from the papers spread across his desk. His dark eyes met hers, and Emma felt her breath catch."
            }
          ];
          const { findStoryByFlexibleSlug } = await import('../../../lib/slug-utils');
          foundStory = findStoryByFlexibleSlug(savedStories, slug);
        }

        if (foundStory) {
          console.log('✅ Setting story state:', foundStory.id);
          setStory(foundStory);
          setLikes(foundStory.likes || 0);

          try {
            const likedStories = safeParseJSON<string[]>('likedStories', []);
            setIsLiked(likedStories.includes(foundStory.id));
          } catch (error) {
            console.error('Error parsing likedStories:', error);
            setIsLiked(false);
          }

          try {
            const followedAuthors = safeParseJSON<string[]>('followedAuthors', []);
            setIsFollowing(followedAuthors.includes(foundStory.author));
          } catch (error) {
            console.error('Error parsing followedAuthors:', error);
            setIsFollowing(false);
          }

          try {
            const bookmarkedStories = safeParseJSON<string[]>('bookmarkedStories', []);
            setIsBookmarked(bookmarkedStories.includes(foundStory.id));
          } catch (error) {
            console.error('Error parsing bookmarkedStories:', error);
            setIsBookmarked(false);
          }
        } else {
          console.log('❌ No story found after all attempts');
        }

        // Set user state for authentication checks
        setUser(currentUser);
        setIsUserLoading(false);
      } catch (error: any) {
        console.error('❌ Error loading story:', {
          message: error?.message,
          stack: error?.stack,
          error
        });
        setIsUserLoading(false);
      } finally {
        // Always set loading to false, even if there's an error
        console.log('🏁 Setting loading to false');
        setLoading(false);
      }
    };

    if (slug) {
      loadStory().catch((error) => {
        // Extra safety catch
        console.error('❌ Unhandled error in loadStory:', error);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [slug]);

  const handleLike = () => {
    if (!user) {
      toast.error('Please login to like stories');
      return;
    }

    if (!story || !story.id) {
      console.error('No story available to like');
      return;
    }

    const newIsLiked = !isLiked;
    const newLikes = newIsLiked ? likes + 1 : likes - 1;

    setIsLiked(newIsLiked);
    setLikes(newLikes);

    // Update localStorage
    try {
      const likedStories = JSON.parse(localStorage.getItem('likedStories') || '[]');
      if (newIsLiked) {
        if (!likedStories.includes(story.id)) {
          likedStories.push(story.id);
        }
      } else {
        const index = likedStories.indexOf(story.id);
        if (index > -1) {
          likedStories.splice(index, 1);
        }
      }
      safeSetJSON('likedStories', likedStories);

      // Update story likes in publishedStories if applicable
      const publishedStories = safeParseJSON<any[]>('publishedStories', []);
      const updatedStories = publishedStories.map((s: any) =>
        s.id === story.id ? { ...s, likes: newLikes } : s
      );
      safeSetJSON('publishedStories', updatedStories);

      toast.success(newIsLiked ? 'Story liked!' : 'Like removed');
    } catch (error) {
      console.error('Error updating likes:', error);
      toast.error('Failed to update like');
    }
  };

  const handleFollow = () => {
    if (!user) {
      toast.error('Please login to follow authors');
      return;
    }

    if (!story || !story.author) {
      console.error('No story available to follow');
      return;
    }

    const newIsFollowing = !isFollowing;
    setIsFollowing(newIsFollowing);

    try {
      const followedAuthors = JSON.parse(localStorage.getItem('followedAuthors') || '[]');
      if (newIsFollowing) {
        if (!followedAuthors.includes(story.author)) {
          followedAuthors.push(story.author);
        }
      } else {
        const index = followedAuthors.indexOf(story.author);
        if (index > -1) {
          followedAuthors.splice(index, 1);
        }
      }
      safeSetJSON('followedAuthors', followedAuthors);
      toast.success(newIsFollowing ? `Following ${story.author}!` : `Unfollowed ${story.author}`);
    } catch (error) {
      console.error('Error updating follow status:', error);
      toast.error('Failed to update follow');
    }
  };

  const handleBookmark = () => {
    if (!story || !story.id) {
      console.error('No story available to bookmark');
      return;
    }

    const newIsBookmarked = !isBookmarked;
    setIsBookmarked(newIsBookmarked);

    try {
      const bookmarkedStories = JSON.parse(localStorage.getItem('bookmarkedStories') || '[]');
      if (newIsBookmarked) {
        if (!bookmarkedStories.includes(story.id)) {
          bookmarkedStories.push(story.id);
        }
      } else {
        const index = bookmarkedStories.indexOf(story.id);
        if (index > -1) {
          bookmarkedStories.splice(index, 1);
        }
      }
      safeSetJSON('bookmarkedStories', bookmarkedStories);
      toast.success(newIsBookmarked ? 'Story bookmarked!' : 'Bookmark removed');
    } catch (error) {
      console.error('Error updating bookmark status:', error);
      toast.error('Failed to update bookmark');
    }
  };

  const handleShare = () => {
    if (!story) {
      toast.error('No story to share');
      return;
    }
    setShowShareDialog(true);
  };

  const handleSocialShare = (platform: string) => {
    if (!story) return;

    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(story.title);
    const text = encodeURIComponent(story.content.substring(0, 100) + '...');

    let shareUrl = '';

    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${title}&url=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${title}%20${url}`;
        break;
      case 'copy':
        navigator.clipboard?.writeText(window.location.href)
          .then(() => toast.success('Link copied to clipboard!'))
          .catch(() => {
            alert(`Share this link: ${window.location.href}`);
            toast.success('Link ready to share!');
          });
        setShowShareDialog(false);
        return;
      case 'email':
        shareUrl = `mailto:?subject=${title}&body=${text}%0A%0A${url}`;
        break;
      default:
        return;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
    setShowShareDialog(false);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
            <p className="text-muted-foreground">Loading story...</p>
          </div>
        </div>
      </div>
    );
  }

  // Story not found
  if (!story) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Story not found</h1>
            <p className="text-muted-foreground mb-6">The story you're looking for doesn't exist or has been removed.</p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => router.push('/explore')} variant="default">
                Explore Stories
              </Button>
              <Button onClick={() => router.push('/')} variant="outline">
                Go back to home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={() => router.push('/')}
            variant="ghost"
            className="mb-6 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <article className="bg-white border rounded-lg overflow-hidden shadow-lg">
            {/* Cover Image - Show if coverImage exists */}
            {story.coverImage && (
              <div className="w-full h-64 md:h-80 lg:h-96 overflow-hidden bg-gradient-to-br from-purple-100 to-pink-100">
                <img
                  src={story.coverImage}
                  alt={story.title}
                  className="w-full h-full object-cover object-center"
                  onError={(e) => {
                    // Hide image if it fails to load
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}

            <div className="p-6 md:p-8">
              {/* Title - Show at top */}
              <h1 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {story.title}
              </h1>

              {/* Author and Actions */}
              <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>by {story.author || 'Anonymous'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleFollow}
                    variant="outline"
                    size="sm"
                    className={`text-xs ${isFollowing ? 'bg-purple-50 border-purple-200 text-purple-700' : 'border-gray-200 hover:bg-purple-50'} ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={!user}
                    title={!user ? 'Login to follow authors' : ''}
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  <Button
                    onClick={handleBookmark}
                    variant="ghost"
                    size="sm"
                    className={`text-xs ${isBookmarked ? 'text-purple-600' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>

              {/* Stats and Share */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b">
                <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span>{story.views?.toLocaleString() || 0} views</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleLike}
                      className={`flex items-center gap-1 hover:text-red-600 transition-colors ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={!user}
                      title={!user ? 'Login to like stories' : ''}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-red-500'}`} />
                      <span>{likes?.toLocaleString() || 0} likes</span>
                    </button>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="text-purple-600 border-purple-200 hover:bg-purple-50 w-full sm:w-auto"
                  onClick={handleShare}
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>

              {/* Story Content */}
              <div className="prose prose-lg max-w-none">
                {story.content && story.content.trim() ? (
                  <div className="text-gray-800 dark:text-gray-200 leading-relaxed text-base md:text-lg">
                    {story.content.split('\n\n\n').filter((p: string) => p.trim()).map((paragraph: string, idx: number) => {
                      // Check if paragraph is a heading (starts with ** and ends with **)
                      const isHeading = paragraph.trim().match(/^\*\*(.+?)\*\*$/);
                      if (isHeading) {
                        return (
                          <h1 key={idx} className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-8 mb-6 first:mt-0 text-center">
                            {isHeading[1]}
                          </h1>
                        );
                      }

                      // Regular paragraph with bold text support
                      const parts = paragraph.split(/(\*\*.+?\*\*)/g);
                      return (
                        <p key={idx} className="mb-6 whitespace-pre-wrap leading-relaxed">
                          {parts.map((part: string, partIdx: number) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return (
                                <strong key={partIdx} className="font-bold text-gray-900 dark:text-gray-100">
                                  {part.slice(2, -2)}
                                </strong>
                              );
                            }
                            return <span key={partIdx}>{part}</span>;
                          })}
                        </p>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p>Story content is not available.</p>
                  </div>
                )}
              </div>

              <CommentSection user={user} isUserLoading={isUserLoading} />
            </div>
          </article>
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share this story</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 py-4">
            <button
              onClick={() => handleSocialShare('facebook')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Facebook className="h-8 w-8 text-blue-600" />
              <span className="text-sm font-medium">Facebook</span>
            </button>

            <button
              onClick={() => handleSocialShare('twitter')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Twitter className="h-8 w-8 text-blue-400" />
              <span className="text-sm font-medium">Twitter</span>
            </button>

            <button
              onClick={() => handleSocialShare('whatsapp')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-green-50 transition-colors"
            >
              <MessageCircle className="h-8 w-8 text-green-600" />
              <span className="text-sm font-medium">WhatsApp</span>
            </button>

            <button
              onClick={() => handleSocialShare('copy')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Copy className="h-8 w-8 text-gray-600" />
              <span className="text-sm font-medium">Copy Link</span>
            </button>

            <button
              onClick={() => handleSocialShare('email')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Mail className="h-8 w-8 text-red-600" />
              <span className="text-sm font-medium">Email</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StoryReader;
