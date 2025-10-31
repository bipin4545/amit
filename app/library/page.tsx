'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { BookOpen, Eye, Heart, Edit, Trash2, MoreHorizontal } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';

const Library = () => {
  const router = useRouter();
  const [publishedStories, setPublishedStories] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);
  const [likedStoryIds, setLikedStoryIds] = useState<number[]>([]);
  const [bookmarkedStoryIds, setBookmarkedStoryIds] = useState<number[]>([]);
  
  useEffect(() => {
    setMounted(true);
    // Load published stories from localStorage
    try {
      const stored = localStorage.getItem('publishedStories');
      if (stored) {
        const parsed = JSON.parse(stored);
        setPublishedStories(parsed);
      }
      
      // Load liked stories
      const liked = JSON.parse(localStorage.getItem('likedStories') || '[]');
      setLikedStoryIds(liked);
      
      // Load bookmarked stories
      const bookmarked = JSON.parse(localStorage.getItem('bookmarkedStories') || '[]');
      setBookmarkedStoryIds(bookmarked);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, []);

  const myStories = publishedStories; // Assuming published stories are user's own stories
  
  const likedStories = publishedStories.filter(story => likedStoryIds.includes(story.id));
  
  const bookmarkedStories = publishedStories.filter(story => bookmarkedStoryIds.includes(story.id));
  
  const allPersonalStories = [...myStories, ...likedStories, ...bookmarkedStories].filter(
    (story, index, self) => self.findIndex(s => s.id === story.id) === index // Remove duplicates
  );

  return (
    <>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">My Library</h1>
            </div>

            {/* My Stories Section */}
            {mounted && myStories.length > 0 && (
              <div className="mb-12" suppressHydrationWarning>
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  📝 My Stories
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {myStories.map((story) => (
                    <Card key={`my-${story.id}`} className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                      <div className="relative aspect-[1/2] max-h-48 overflow-hidden">
                        <img
                          src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=96&h=192&fit=crop&crop=center"}
                          alt={story.title}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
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
                            onClick={async () => {
                              const { createStoryUrl } = await import('../../lib/slug-utils');
                              // Get all published stories to ensure slug uniqueness
                              const publishedStories = JSON.parse(localStorage.getItem('publishedStories') || '[]');
                              const existingTitles = publishedStories.map((s: any) => s.title);
                              router.push(createStoryUrl(story.title, existingTitles));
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
                                onClick={() => {
                                  if (confirm('Are you sure you want to delete this story?')) {
                                    const updated = publishedStories.filter(s => s.id !== story.id);
                                    localStorage.setItem('publishedStories', JSON.stringify(updated));
                                    setPublishedStories(updated);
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
            {mounted && likedStories.length > 0 && (
              <div className="mb-12" suppressHydrationWarning>
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                  ❤️ Liked Stories
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {likedStories.map((story) => (
                    <Card key={`liked-${story.id}`} className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                      <div className="relative aspect-[1/2] max-h-48 overflow-hidden">
                        <img
                          src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=96&h=192&fit=crop&crop=center"}
                          alt={story.title}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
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
                          onClick={async () => {
                            const { createStoryUrl } = await import('../../lib/slug-utils');
                            router.push(createStoryUrl(story.id, story.title));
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
            {mounted && bookmarkedStories.length > 0 && (
              <div className="mb-12" suppressHydrationWarning>
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                  🔖 Bookmarked Stories
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {bookmarkedStories.map((story) => (
                    <Card key={`bookmarked-${story.id}`} className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                      <div className="relative aspect-[1/2] max-h-48 overflow-hidden">
                        <img
                          src={story.coverImage || "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=96&h=192&fit=crop&crop=center"}
                          alt={story.title}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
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
                          onClick={async () => {
                            const { createStoryUrl } = await import('../../lib/slug-utils');
                            router.push(createStoryUrl(story.id, story.title));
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
            {mounted && allPersonalStories.length === 0 && (
              <div className="text-center py-16" suppressHydrationWarning>
                <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-semibold mb-2">Your library is empty</h2>
                <p className="text-muted-foreground mb-6">
                  Start exploring and liking stories to build your personal library
                </p>
                <Button 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  onClick={() => router.push('/explore')}
                >
                  Explore Stories
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Library;
