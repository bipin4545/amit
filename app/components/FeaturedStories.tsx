'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, Heart, Clock } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { useRouter } from 'next/navigation';

const FeaturedStories = () => {
  const router = useRouter();
  const [sectionContent, setSectionContent] = useState({
    title: "Featured Stories",
    subtitle: "Discover the most popular and highly-rated stories from our community"
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.content?.featuredStories) {
            setSectionContent(data.content.featuredStories);
          }
        }
      } catch (error) {
        console.error('Error fetching featured stories content:', error);
      }
    };
    fetchContent();
    
    const handleContentUpdate = () => fetchContent();
    window.addEventListener('contentUpdated', handleContentUpdate);
    return () => window.removeEventListener('contentUpdated', handleContentUpdate);
  }, []);
  
  const featuredStories = [
    {
      id: 1,
      title: "Midnight Desires",
      excerpt: "A passionate encounter between strangers that ignites into something more...",
      tags: ["Romance", "Passionate", "Contemporary"],
      views: 15420,
      likes: 2341,
      readTime: "12 min",
      image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=300&h=400&fit=crop",
      content: "The rain pelted against the window as Sarah hurried through the empty streets. She never expected to find herself in a stranger's arms that night, but fate had other plans..."
    },
    {
      id: 2,
      title: "Forbidden Attraction",
      excerpt: "When professional boundaries blur, desire takes control in this steamy office romance...",
      tags: ["Office Romance", "Forbidden", "Steamy"],
      views: 12890,
      likes: 1876,
      readTime: "15 min",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=400&fit=crop",
      content: "The elevator doors closed, leaving them alone. The tension that had been building for months finally reached its breaking point..."
    },
    {
      id: 3,
      title: "Summer Heat",
      excerpt: "A vacation fling turns into an unforgettable summer of passion and discovery...",
      tags: ["Vacation", "Summer", "Passionate"],
      views: 18765,
      likes: 2987,
      readTime: "18 min",
      image: "https://images.unsplash.com/photo-1721322800607-8c38375eef04?w=300&h=400&fit=crop",
      content: "The Mediterranean sun kissed her skin as she walked along the beach. Little did she know that this vacation would change everything..."
    },
    {
      id: 4,
      title: "Secret Rendezvous",
      excerpt: "Hidden meetings and stolen glances lead to an intense affair that changes everything...",
      tags: ["Secret", "Intense", "Drama"],
      views: 14230,
      likes: 2156,
      readTime: "16 min",
      image: "https://images.unsplash.com/photo-1500673922987-e212871fec22?w=300&h=400&fit=crop",
      content: "The coffee shop was their secret meeting place. Every Tuesday at 3 PM, they would steal these precious moments together..."
    },
    {
      id: 5,
      title: "Workplace Temptation",
      excerpt: "Late nights at the office become the setting for an irresistible attraction...",
      tags: ["Office", "Temptation", "Professional"],
      views: 11567,
      likes: 1789,
      readTime: "14 min",
      image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=300&h=400&fit=crop",
      content: "Working late had become routine, but tonight was different. The chemistry between them could no longer be ignored..."
    },
    {
      id: 6,
      title: "Moonlit Confession",
      excerpt: "Under the stars, two hearts finally reveal their deepest desires...",
      tags: ["Romantic", "Emotional", "Night"],
      views: 13445,
      likes: 2234,
      readTime: "13 min",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=400&fit=crop",
      content: "The garden was bathed in moonlight as they walked together. Tonight, all secrets would be revealed..."
    }
  ];

  const handleReadStory = (story: any) => {
    router.push(`/story/${story.id}`);
  };

  // Group stories into chunks of 4
  const storyChunks = [];
  for (let i = 0; i < featuredStories.length; i += 4) {
    storyChunks.push(featuredStories.slice(i, i + 4));
  }

  return (
    <section id="featured-stories" className="py-20 bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-200">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {sectionContent.title}
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            {sectionContent.subtitle}
          </p>
        </div>
        
        <div className="max-w-7xl mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {storyChunks.map((chunk, chunkIndex) => (
                <CarouselItem key={chunkIndex}>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {chunk.map((story) => (
                      <div key={story.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                        <div className="aspect-video overflow-hidden">
                          <img 
                            src={story.image} 
                            alt={story.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        
                        <div className="p-4">
                          <h3 className="text-sm font-bold mb-2 text-gray-800 dark:text-gray-100 line-clamp-2">{story.title}</h3>
                          <p className="text-xs text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">{story.excerpt}</p>
                          
                          <div className="flex flex-wrap gap-1 mb-2">
                            {story.tags.slice(0, 2).map((tag) => (
                              <span key={tag} className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">
                                {tag}
                              </span>
                            ))}
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                <span>{(story.views / 1000).toFixed(1)}k</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Heart className="h-3 w-3 text-red-500" />
                                <span>{(story.likes / 1000).toFixed(1)}k</span>
                              </div>
                            </div>
                          </div>
                          
                          <Button 
                            size="sm" 
                            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs py-1"
                            onClick={() => handleReadStory(story)}
                          >
                            Read Story
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-4" />
            <CarouselNext className="right-4" />
          </Carousel>
        </div>
        
        <div className="text-center mt-12">
          <Button 
            size="lg" 
            variant="outline" 
            className="border-purple-300 text-purple-700 hover:bg-purple-50"
            onClick={() => router.push('/explore')}
          >
            View All Stories
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedStories;
