'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen, Calendar, Eye, Heart, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { supabase } from '@/lib/supabase/client';
import { AuthManager } from '@/lib/auth';

const Home = () => {
  const router = useRouter();
  const [userStories, setUserStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserStories();
  }, []);

  const fetchUserStories = async () => {
    try {
      setLoading(true);
      
      // Check if user is logged in
      const currentUser = await AuthManager.getCurrentUser();
      if (!currentUser) {
        setUserStories([]);
        setLoading(false);
        return;
      }

      // Get session token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setUserStories([]);
        setLoading(false);
        return;
      }

      // Fetch user's stories from database
      const { data: stories, error } = await supabase
        .from('stories')
        .select(`
          id,
          title,
          content,
          excerpt,
          slug,
          views,
          likes,
          created_at,
          status,
          is_public
        `)
        .eq('user_id', currentUser.id)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching stories:', error);
        setUserStories([]);
      } else {
        const transformed = (stories || []).map((story: any) => ({
          id: story.id,
          title: story.title,
          slug: story.slug,
          createdAt: story.created_at,
          views: story.views || 0,
          likes: story.likes || 0,
          preview: story.excerpt || story.content?.substring(0, 100) + '...' || 'No preview available',
          status: story.status,
          isPublic: story.is_public
        }));
        setUserStories(transformed);
      }
    } catch (error) {
      console.error('Error fetching user stories:', error);
      setUserStories([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold text-foreground">Your Stories</h1>
            <Button
              onClick={async () => {
                const currentUser = await AuthManager.getCurrentUser();
                if (currentUser) {
                  router.push('/create');
                } else {
                  router.push('/auth/login?redirectTo=/create');
                }
              }}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            >
              <Plus className="mr-2 h-5 w-5" />
              Create New Story
            </Button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
              <p className="text-muted-foreground">Loading your stories...</p>
            </div>
          ) : userStories.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No stories yet</h2>
              <p className="text-muted-foreground mb-6">
                Create your first personalized story to get started
              </p>
              <Button
                onClick={async () => {
                  const currentUser = await AuthManager.getCurrentUser();
                  if (currentUser) {
                    router.push('/create');
                  } else {
                    router.push('/auth/login?redirectTo=/create');
                  }
                }}
                className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              >
                <Plus className="mr-2 h-5 w-5" />
                Create Your First Story
              </Button>
            </div>
          ) : (
            <div className="grid gap-6">
              {userStories.map((story) => (
                <div
                  key={story.id}
                  className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => router.push(`/story/${story.id}`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">{story.title}</h3>
                      <p className="text-muted-foreground mb-4">{story.preview}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span suppressHydrationWarning>
                            {new Date(story.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {story.views} views
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {story.likes} likes
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent card click
                        if (story.status === 'published' && story.isPublic) {
                          router.push(`/story/${story.slug || story.id}`);
                        } else {
                          router.push(`/library`);
                        }
                      }}
                    >
                      Read More
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
