'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen, Calendar, Eye, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

const Home = () => {
  const router = useRouter();

  // Mock user stories data
  const userStories = [
    {
      id: 1,
      title: "Forbidden Desires",
      createdAt: "2024-01-15",
      views: 245,
      likes: 89,
      preview: "A tale of unexpected attraction between two strangers..."
    },
    {
      id: 2,
      title: "Midnight Encounter",
      createdAt: "2024-01-10",
      views: 189,
      likes: 67,
      preview: "Under the moonlight, passion ignites in the most unexpected..."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold text-foreground">Your Stories</h1>
            <Button
              onClick={() => router.push('/edit/new')}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            >
              <Plus className="mr-2 h-5 w-5" />
              Create New Story
            </Button>
          </div>

          {userStories.length === 0 ? (
            <div className="text-center py-16">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No stories yet</h2>
              <p className="text-muted-foreground mb-6">
                Create your first personalized story to get started
              </p>
              <Button
                onClick={() => router.push('/edit/new')}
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
                        router.push(`/story/${story.id}`);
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
