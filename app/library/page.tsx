'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { BookOpen, Eye, Heart, Edit, Trash2, MoreHorizontal, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import { AuthManager } from '@/lib/auth';

interface Story {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  author: string;
  views: number;
  likes: number;
  coverImage?: string;
  preview?: string;
  slug?: string;
}

const Library = () => {
  const router = useRouter();
  const [myStories, setMyStories] = useState<Story[]>([]);
  const [likedStories, setLikedStories] = useState<Story[]>([]);
  const [bookmarkedStories, setBookmarkedStories] = useState<Story[]>([]);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{checked: boolean, user: any, error: string | null}>({
    checked: false,
    user: null,
    error: null
  });

  // Set mounted when component mounts (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Simple auth check - redirect if not logged in (client-side only)
  useEffect(() => {
    // Only run on client-side
    if (!mounted) return;

    const checkAuth = async () => {
      try {
        console.log('🔍 Checking authentication status...');
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error) {
          console.log('❌ Auth check error:', error);
          setAuthStatus({ checked: true, user: null, error: error.message });
          // Redirect to login page immediately
          console.log('🔄 Redirecting to login...');
          router.push('/auth/login?redirectTo=/library');
          return;
        } else if (user) {
          console.log('✅ User authenticated:', user.id);
          setAuthStatus({ checked: true, user: user, error: null });

          // Now fetch the library data
          await fetchLibraryData();
        } else {
          console.log('⚠️ No user found, redirecting to login...');
          setAuthStatus({ checked: true, user: null, error: 'Not logged in' });
          // Redirect to login page
          router.push('/auth/login?redirectTo=/library');
          return;
        }
      } catch (err) {
        console.log('❌ Auth check failed:', err);
        setAuthStatus({ checked: true, user: null, error: 'Auth check failed' });
        // Redirect to login on any auth error
        router.push('/auth/login?redirectTo=/library');
        return;
      }
    };

    checkAuth();
  }, [mounted, router]);
  
  const fetchLibraryData = async () => {
    try {
      console.log('🔄 Starting DETAILED library data fetch...');
      setLoading(true);
      setError(null);
      
      // Get current user (should already be authenticated from the auth check)
      console.log('🔍 Getting current user...');
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      console.log('🔍 User fetch result:', {
        hasUser: !!user,
        userId: user?.id,
        userError: userError?.message,
        userErrorCode: userError?.code
      });
      
      if (userError || !user) {
        console.log('❌ User not authenticated in fetchLibraryData');
        setError('Please log in to view your library.');
        setLoading(false);
        return;
      }

      console.log('✅ User confirmed in fetchLibraryData:', user.id);

      // Try to get user's stories using regular Supabase client (simpler)
      console.log('🔍 Querying stories for user:', user.id);
      const { data: storiesData, error: storiesError } = await supabase
        .from('stories')
        .select(`
          id,
          title,
          content,
          excerpt,
          views,
          likes,
          slug,
          cover_image,
          user_id,
          created_at,
          is_deleted
        `)
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false });

      console.log('🔍 Stories query result:', {
        storiesError: storiesError?.message,
        storiesErrorCode: storiesError?.code,
        storiesCount: storiesData?.length || 0,
        hasData: !!storiesData
      });

      if (storiesError) {
        console.log('❌ Error fetching stories:', {
          message: storiesError.message,
          code: storiesError.code,
          details: storiesError.details,
          hint: storiesError.hint,
          fullError: storiesError
        });
        setError(`Failed to load stories: ${storiesError.message}`);
        setMyStories([]);
      } else {
        console.log('✅ Fetched stories count:', storiesData?.length || 0);
        console.log('📋 Stories data sample:', storiesData?.slice(0, 2));
        const transformed = (storiesData || []).map((story: any) => ({
          id: story.id,
          title: story.title,
          content: story.content,
          excerpt: story.excerpt,
          author: 'You',
          views: story.views || 0,
          likes: story.likes || 0,
          slug: story.slug,
          coverImage: story.cover_image || null,
          preview: story.excerpt || story.content?.substring(0, 150) + '...'
        }));
        console.log('✅ Transformed stories with cover images:', transformed.map(s => ({ id: s.id, title: s.title, coverImage: s.coverImage })));
        setMyStories(transformed);
      }

      // For now, skip likes and bookmarks to focus on getting basic stories working
      setLikedStories([]);
      setBookmarkedStories([]);

    } catch (error) {
      console.log('❌ CRITICAL ERROR in fetchLibraryData:', {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        fullError: error,
        type: typeof error,
        name: error instanceof Error ? error.name : 'Unknown'
      });
      setError('Failed to load library. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  };
  
  const allPersonalStories = [...myStories, ...likedStories, ...bookmarkedStories].filter(
    (story, index, self) => self.findIndex(s => s.id === story.id) === index // Remove duplicates
  );

  return (
    <>
      <div className="min-h-screen bg-background">
        <Header />

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Show loading while checking auth on client-side */}
            {!mounted && (
              <div className="text-center py-16">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
                <p className="text-muted-foreground">Loading...</p>
              </div>
            )}

            {/* Only show content after client-side mounting and auth check */}
            {mounted && !authStatus.checked && (
              <div className="text-center py-16">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
                <p className="text-muted-foreground">Checking authentication...</p>
              </div>
            )}

            {/* Show library content only when user is authenticated */}
            {mounted && authStatus.checked && authStatus.user && (
              <>
                <div className="flex items-center justify-between mb-8">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">My Library</h1>
                  <Button
                    onClick={fetchLibraryData}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    disabled={loading}
                  >
                    <Loader2 className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>

                {/* Loading State */}
                {loading && (
                  <div className="text-center py-16">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
                    <p className="text-muted-foreground">Loading your library...</p>
                  </div>
                )}

                {/* Error State */}
                {error && !loading && (
                  <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm font-medium mb-2">❌ Error loading library</p>
                    <p className="text-red-600 text-sm mb-2">{error}</p>
                    <Button
                      onClick={fetchLibraryData}
                      variant="outline"
                      size="sm"
                      className="mr-2"
                    >
                      Try Again
                    </Button>
                    <Button
                      onClick={() => router.push('/auth/login')}
                      variant="outline"
                      size="sm"
                    >
                      Login
                    </Button>
                  </div>
                )}

                {/* My Stories Section */}
                {!loading && mounted && myStories.length > 0 && (
                  <div className="mb-12" suppressHydrationWarning>
                    <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      📝 My Stories ({myStories.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {myStories.map((story) => (
                        <Card key={`my-${story.id}`} className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                          <div className="relative aspect-video max-h-64 overflow-hidden rounded-t-lg bg-gray-100 dark:bg-gray-700">
                            <img
                              src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center"}
                              alt={story.title}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                              style={{ objectPosition: 'center' }}
                              onLoad={() => console.log(`✅ Image loaded for story "${story.title}":`, story.coverImage)}
                              onError={(e) => {
                                console.log(`❌ Image failed to load for story "${story.title}":`, story.coverImage);
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center";
                              }}
                            />
                            <div className="absolute top-3 left-3">
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">My Story</span>
                            </div>
                          </div>

                          <CardContent className="p-4">
                            <p className="text-gray-700 mb-3 line-clamp-3 text-sm">
                              {story.preview || story.content?.substring(0, 150) + '...'}
                            </p>

                            <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                {story.author}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <Eye className="h-3 w-3" />
                                  {story.views || 0}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Heart className="h-3 w-3" />
                                  {story.likes || 0}
                                </span>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 border-purple-200 text-purple-700 hover:bg-purple-50"
                                onClick={() => {
                                  if (story.slug) {
                                    router.push(`/story/${story.slug}`);
                                  } else {
                                    router.push(`/story/${story.id}`);
                                  }
                                }}
                              >
                                <Eye className="mr-1 h-3 w-3" />
                                Read
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => router.push(`/edit/${story.id}`)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Story
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={async () => {
                                      if (confirm('Are you sure you want to delete this story?')) {
                                        try {
                                          // Get session for authenticated client
                                          const { data: { session } } = await supabase.auth.getSession();
                                          if (!session) {
                                            alert('Please log in again to delete stories.');
                                            return;
                                          }

                                          // Create authenticated client for delete operation
                                          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
                                          const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

                                          const authenticatedSupabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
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

                                          // Use type assertion to bypass TypeScript limitation
                                          const updateQuery = authenticatedSupabase
                                            .from('stories')
                                            .update({ is_deleted: true } as never)
                                            .eq('id', story.id);

                                          const { error } = await updateQuery;

                                          if (error) {
                                            console.log('Error deleting story:', {
                                              message: error.message,
                                              code: error.code,
                                              details: error.details,
                                              hint: error.hint,
                                              fullError: error
                                            });
                                            alert('Failed to delete story. Please try again.');
                                          } else {
                                            // Refresh library
                                            fetchLibraryData();
                                          }
                                        } catch (error) {
                                          console.log('Error deleting story:', {
                                            error: error instanceof Error ? error.message : String(error),
                                            stack: error instanceof Error ? error.stack : undefined,
                                            fullError: error
                                          });
                                          alert('Failed to delete story. Please try again.');
                                        }
                                      }
                                    }}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Liked Stories Section */}
                {!loading && mounted && likedStories.length > 0 && (
                  <div className="mb-12" suppressHydrationWarning>
                    <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                      ❤️ Liked Stories
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {likedStories.map((story) => (
                        <Card key={`liked-${story.id}`} className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                          <div className="relative aspect-video max-h-64 overflow-hidden rounded-t-lg bg-gray-100 dark:bg-gray-700">
                            <img
                              src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center"}
                              alt={story.title}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                              style={{ objectPosition: 'center' }}
                            />
                            <div className="absolute top-3 left-3">
                              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">Liked</span>
                            </div>
                          </div>

                          <CardContent className="p-4">
                            <p className="text-gray-700 mb-3 line-clamp-3 text-sm">
                              {story.preview || story.content?.substring(0, 150) + '...'}
                            </p>

                            <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                {story.author}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <Eye className="h-3 w-3" />
                                  {story.views || 0}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Heart className="h-3 w-3" />
                                  {story.likes || 0}
                                </span>
                              </div>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full border-purple-200 text-purple-700 hover:bg-purple-50"
                              onClick={() => {
                                if (story.slug) {
                                  router.push(`/story/${story.slug}`);
                                } else {
                                  router.push(`/story/${story.id}`);
                                }
                              }}
                            >
                              <Eye className="mr-1 h-3 w-3" />
                              Read Story
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bookmarked Stories Section */}
                {!loading && mounted && bookmarkedStories.length > 0 && (
                  <div className="mb-12" suppressHydrationWarning>
                    <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                      🔖 Bookmarked Stories
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {bookmarkedStories.map((story) => (
                        <Card key={`bookmarked-${story.id}`} className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                          <div className="relative aspect-video max-h-64 overflow-hidden rounded-t-lg bg-gray-100 dark:bg-gray-700">
                            <img
                              src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center"}
                              alt={story.title}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                              style={{ objectPosition: 'center' }}
                            />
                            <div className="absolute top-3 left-3">
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">Bookmarked</span>
                            </div>
                          </div>

                          <CardContent className="p-4">
                            <p className="text-gray-700 mb-3 line-clamp-3 text-sm">
                              {story.preview || story.content?.substring(0, 150) + '...'}
                            </p>

                            <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                              <span className="flex items-center gap-1">
                                <BookOpen className="h-3 w-3" />
                                {story.author}
                              </span>
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <Eye className="h-3 w-3" />
                                  {story.views || 0}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Heart className="h-3 w-3" />
                                  {story.likes || 0}
                                </span>
                              </div>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full border-purple-200 text-purple-700 hover:bg-purple-50"
                              onClick={() => {
                                if (story.slug) {
                                  router.push(`/story/${story.slug}`);
                                } else {
                                  router.push(`/story/${story.id}`);
                                }
                              }}
                            >
                              <Eye className="mr-1 h-3 w-3" />
                              Read Story
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!loading && mounted && allPersonalStories.length === 0 && (
                  <div className="text-center py-16" suppressHydrationWarning>
                    <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-2xl font-semibold mb-2">Your library is empty</h2>
                    <p className="text-muted-foreground mb-6">
                      {myStories.length === 0
                        ? "Create your first story to get started!"
                        : "Start exploring and liking stories to build your personal library"}
                    </p>
                    <div className="flex gap-4 justify-center">
                      {myStories.length === 0 && (
                        <Button
                          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                          onClick={() => router.push('/create')}
                        >
                          Create Story
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        className="border-purple-200 text-purple-700 hover:bg-purple-50"
                        onClick={() => router.push('/explore')}
                      >
                        Explore Stories
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Library;
