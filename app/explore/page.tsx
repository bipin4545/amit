'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, TrendingUp, Calendar, Eye, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

const Explore = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    'All', 'Romance', 'Steamy', 'Contemporary', 'Historical', 'Fantasy', 'LGBTQ+', 'Dark Romance'
  ];

  const trendingStories = [
    {
      id: 1,
      title: "The Billionaire's Obsession",
      author: "RomanceQueen",
      category: "Contemporary",
      views: 15420,
      likes: 892,
      chapters: 12,
      preview: "When innocent Emma starts working for the ruthless billionaire...",
      isHot: true,
      content: "Emma's first day at Morrison Industries was nothing like she expected. The towering glass building in downtown Manhattan was intimidating enough, but when she stepped into the CEO's office, she knew her life was about to change forever.\n\nAlexander Morrison was everything the rumors said and more. Powerful, demanding, and devastatingly handsome. His steel-gray eyes seemed to see right through her, and when he spoke, his voice sent shivers down her spine."
    },
    {
      id: 2,
      title: "Vampire's Forbidden Love",
      author: "DarkFantasy",
      category: "Fantasy",
      views: 12350,
      likes: 743,
      chapters: 8,
      preview: "In a world where vampires and humans coexist...",
      isNew: true,
      content: "The night was darker than usual when Lydia first saw him. Standing in the shadows of the old cathedral, his pale skin seemed to glow in the moonlight. She should have been afraid, should have run, but something about him drew her closer.\n\n'You shouldn't be here,' he whispered, his voice like velvet in the darkness. 'It's not safe for someone like you.'"
    },
    {
      id: 3,
      title: "The Duke's Secret",
      author: "HistoricalRomance",
      category: "Historical",
      views: 9876,
      likes: 654,
      chapters: 15,
      preview: "Set in Victorian England, Lady Catherine discovers...",
      isHot: true,
      content: "Lady Catherine Ashford had always been the perfect daughter, the perfect lady of society. But when she stumbled upon the Duke of Ravenshollow in his private study, surrounded by forbidden books and maps, she realized there was much more to the mysterious nobleman than met the eye.\n\n'What are you doing here?' he demanded, his dark eyes flashing with something between anger and desire."
    }
  ];

  const handleReadStory = (story: any) => {
    router.push(`/story/${story.id}`);
  };

  return (
    <>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">Explore Stories</h1>
              <p className="text-muted-foreground text-lg">Discover amazing stories from our community</p>
            </div>

            {/* Search Bar */}
            <div className="relative mb-8">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search for stories, authors, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-lg border-purple-200 focus:border-purple-400"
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
                      : "border-purple-200 text-purple-700 hover:bg-purple-50"
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Trending Section */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-5 w-5 text-orange-500" />
                <h2 className="text-4xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Trending Now</h2>
              </div>
              
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {trendingStories.map((story) => (
                  <div
                    key={story.id}
                    className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => handleReadStory(story)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex gap-2">
                        {story.isHot && <Badge variant="destructive">Hot</Badge>}
                        {story.isNew && <Badge className="bg-green-500">New</Badge>}
                      </div>
                      <Badge variant="outline" className="border-purple-200 text-purple-700">{story.category}</Badge>
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-2 hover:text-purple-600 transition-colors">{story.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">by {story.author}</p>
                    <p className="text-muted-foreground text-sm mb-4">{story.preview}</p>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {story.views.toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {story.likes}
                        </div>
                      </div>
                      <span>{story.chapters} chapters</span>
                    </div>
                    
                    <Button 
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReadStory(story);
                      }}
                    >
                      Read Story
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Explore;
