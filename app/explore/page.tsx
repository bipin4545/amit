'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, TrendingUp, Calendar, Eye, Heart, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import type { Story, StoryWithAuthor } from '@/lib/database.types';
import { safeParseJSON } from '@/lib/utils';

interface StoryDisplay {
  id: string;
  title: string;
  author: string;
  category: string;
  views: number;
  likes: number;
  preview: string;
  isHot?: boolean;
  isNew?: boolean;
  slug?: string;
  coverImage?: string | null;
  created_at?: string;
}

const Explore = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stories, setStories] = useState<StoryDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categories = [
    'All', 'Romance', 'Steamy', 'Contemporary', 'Historical', 'Fantasy', 'LGBTQ+', 'Dark Romance'
  ];

  // Fetch stories from Supabase
  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if Supabase is configured (not placeholder)
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
      
      if (!supabaseUrl || !supabaseKey || 
          supabaseUrl.includes('placeholder') || 
          supabaseKey.includes('placeholder')) {
        // Supabase not configured - show empty state
        console.log('⚠️ Supabase not configured. Stories will only show when database is connected.');
        setStories([]);
        setError('Database not configured. Please configure Supabase to view stories.');
        return;
      }

      // Try to fetch from Supabase
      // Query without status field (works with basic setup)
      let { data, error: supabaseError } = await (supabase
        .from('stories')
        .select(`
          id,
          user_id,
          title,
          content,
          excerpt,
          slug,
          views,
          likes,
          categories,
          tags,
          is_public,
          cover_image,
          created_at
        `)
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(20) as any);

      // Handle errors gracefully
      if (supabaseError) {
        // Better error logging - handle empty error objects
        const errorMessage = supabaseError.message || 
                            supabaseError.code || 
                            (typeof supabaseError === 'object' && Object.keys(supabaseError).length > 0 
                              ? JSON.stringify(supabaseError) 
                              : 'Database connection or table issue');
        
        // Log error
        console.error('❌ Supabase query error:', errorMessage);
        setError('Failed to load stories from database. Please try again later.');
        setStories([]);
        return;
      }

      // If we have data, try to enrich with author info (optional)
      if (data && data.length > 0) {
        // Try to get user profiles separately (won't fail if it doesn't work)
        try {
          const userIds = data.map((s: any) => s.user_id).filter(Boolean);
          if (userIds.length > 0) {
            const { data: profiles } = await supabase
              .from('user_profiles')
              .select('id, username, full_name')
              .in('id', userIds);
            
            // Create a map for quick lookup
            const profileMap = new Map();
            if (profiles) {
              profiles.forEach((p: any) => {
                profileMap.set(p.id, p);
              });
            }
            
            // Add author info to stories
            data = data.map((story: any) => ({
              ...story,
              user_profiles: profileMap.get(story.user_id) || null
            }));
          }
        } catch (profileError) {
          // Ignore profile fetch errors, continue without author info
          console.log('Could not fetch author profiles, continuing without them');
        }
      }

      if (data && data.length > 0) {
        // Transform Supabase data to display format
        const transformedStories: StoryDisplay[] = data.map((story: any) => {
          const isRecent = new Date(story.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          const isPopular = story.views > 100 || story.likes > 50;
          
          return {
            id: story.id,
            title: story.title,
            author: story.user_profiles?.username || story.user_profiles?.full_name || 'Anonymous',
            category: story.categories?.[0] || story.tags?.[0] || 'Romance',
            views: story.views || 0,
            likes: story.likes || 0,
            preview: story.excerpt || story.content?.substring(0, 150) + '...' || '',
            isHot: isPopular,
            isNew: isRecent,
            slug: story.slug,
            coverImage: story.cover_image || null,
            created_at: story.created_at
          };
        });
        
        setStories(transformedStories);
      } else {
        // No stories in database - show empty state
        console.log('⚠️ No published stories found in database. Stories will only show when published.');
        setStories([]);
      }
    } catch (err) {
      console.error('❌ Error fetching stories:', err);
      setError('Failed to load stories. Please try again later.');
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter stories based on search and category
  const filteredStories = stories.filter((story) => {
    const matchesSearch = searchQuery === '' || 
      story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      story.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      story.preview.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || 
      story.category.toLowerCase() === selectedCategory.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  const handleReadStory = (story: StoryDisplay) => {
    if (story.slug) {
      router.push(`/story/${story.slug}`);
    } else {
    router.push(`/story/${story.id}`);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-background dark:bg-gray-900 transition-colors duration-200">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">Explore Stories</h1>
              <p className="text-muted-foreground dark:text-gray-300 text-lg">Discover amazing stories from our community</p>
            </div>

            {/* Search Bar */}
            <div className="relative mb-8">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search for stories, authors, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-lg border-purple-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 focus:border-purple-400"
              />
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 mb-8">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category.toLowerCase() ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.toLowerCase())}
                  className={`rounded-full ${
                    selectedCategory === category.toLowerCase() 
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" 
                      : "border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
                <p className="text-muted-foreground dark:text-gray-400">Loading stories...</p>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
                <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
                <Button 
                  onClick={fetchStories}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  Try Again
                </Button>
              </div>
            )}

            {/* No Results */}
            {!loading && !error && filteredStories.length === 0 && (
              <div className="text-center py-20">
                <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                <h3 className="text-xl font-semibold mb-2 dark:text-gray-200">No stories found</h3>
                <p className="text-muted-foreground dark:text-gray-400 mb-4">
                  {searchQuery || selectedCategory !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'No stories have been published yet. Be the first to create one!'}
                </p>
                {(searchQuery || selectedCategory !== 'all') && (
                  <Button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    variant="outline"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}

            {/* Stories Grid */}
            {!loading && !error && filteredStories.length > 0 && (
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-orange-500" />
                    <h2 className="text-2xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {selectedCategory === 'all' ? 'All Stories' : `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Stories`}
                    </h2>
                  </div>
                  <p className="text-sm text-muted-foreground dark:text-gray-400">
                    {filteredStories.length} {filteredStories.length === 1 ? 'story' : 'stories'} found
                  </p>
              </div>
              
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredStories.map((story) => (
                  <div
                    key={story.id}
                      className="bg-card dark:bg-gray-800 border dark:border-gray-700 rounded-lg overflow-hidden hover:shadow-lg transition-all hover:scale-[1.02] cursor-pointer"
                    onClick={() => handleReadStory(story)}
                  >
                    {/* Cover Image */}
                    <div className="relative aspect-video max-h-64 overflow-hidden rounded-t-lg bg-gray-100 dark:bg-gray-700">
                      <img
                        src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center"}
                        alt={story.title}
                        className="w-full h-full object-cover object-center"
                        style={{ objectPosition: 'center' }}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=225&fit=crop&crop=center";
                        }}
                      />
                    </div>
                    
                    <div className="p-4 md:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-3 gap-2">
                        <div className="flex flex-wrap gap-1">
                          {story.isHot && <Badge variant="destructive" className="text-xs">Hot</Badge>}
                            {story.isNew && <Badge className="bg-green-500 hover:bg-green-600 text-xs">New</Badge>}
                        </div>
                        <Badge variant="outline" className="border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-400 text-xs w-fit">{story.category}</Badge>
                      </div>
                      
                        <h3 className="text-base md:text-lg font-semibold mb-2 dark:text-gray-100 hover:text-purple-600 dark:hover:text-purple-400 transition-colors line-clamp-2">{story.title}</h3>
                      <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">by {story.author}</p>
                        <p className="text-muted-foreground dark:text-gray-300 text-sm mb-4 line-clamp-3">{story.preview}</p>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-muted-foreground dark:text-gray-400 mb-4">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {story.views.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {story.likes}
                        </div>
                      </div>
                    </div>
                    
                      <Button 
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm py-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReadStory(story);
                        }}
                      >
                        Read Story
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Explore;
