'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

const BlogCarousel = () => {
  const router = useRouter();
  
  const blogPosts = [
    {
      id: 1,
      title: "10 Tips for Writing Compelling Adult Fiction",
      excerpt: "Discover the secrets to creating engaging and memorable adult stories that captivate readers from start to finish.",
      author: "Emma Williams",
      date: "2024-01-15",
      image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=250&fit=crop",
      category: "Writing Tips"
    },
    {
      id: 2,
      title: "The Psychology Behind Romantic Tension",
      excerpt: "Understanding the psychological elements that make romantic tension effective in storytelling.",
      author: "Dr. Sarah Johnson",
      date: "2024-01-12",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop",
      category: "Psychology"
    },
    {
      id: 3,
      title: "Character Development in Adult Romance",
      excerpt: "Learn how to create multi-dimensional characters that readers will fall in love with.",
      author: "Michael Chen",
      date: "2024-01-10",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop",
      category: "Character Development"
    },
    {
      id: 4,
      title: "Setting the Mood: Atmosphere in Erotic Fiction",
      excerpt: "Explore techniques for creating immersive atmospheres that enhance the reading experience.",
      author: "Lisa Rodriguez",
      date: "2024-01-08",
      image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=250&fit=crop",
      category: "Atmosphere"
    },
    {
      id: 5,
      title: "The Art of Pacing in Adult Stories",
      excerpt: "Master the rhythm and pacing that keeps readers engaged throughout your narrative.",
      author: "James Parker",
      date: "2024-01-05",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=250&fit=crop",
      category: "Pacing"
    }
  ];

  const handleReadBlog = (postId: number) => {
    router.push(`/blog/${postId}`);
  };

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Latest from Our Blog
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Insights, tips, and inspiration for writers and readers alike
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {blogPosts.map((post) => (
                <CarouselItem key={post.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <div 
                    className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 h-full cursor-pointer"
                    onClick={() => handleReadBlog(post.id)}
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      <img 
                        src={post.image} 
                        alt={post.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-medium">
                          {post.category}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-bold mb-3 text-gray-800 line-clamp-2 hover:text-purple-600 transition-colors">
                        {post.title}
                      </h3>
                      
                      <p className="text-gray-600 mb-4 line-clamp-3">{post.excerpt}</p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          <span>{post.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(post.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <Button 
                        variant="outline" 
                        className="w-full group hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white hover:border-transparent"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReadBlog(post.id);
                        }}
                      >
                        Read More
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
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
            onClick={() => router.push('/blog')}
          >
            Visit Our Blog
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BlogCarousel;
