'use client';

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

const Blog = () => {
  const router = useRouter();
  
  const blogPosts = [
    {
      id: 1,
      title: "The Art of Writing Compelling Romance Characters",
      excerpt: "Learn how to create characters that readers will fall in love with. We explore character development techniques used by bestselling romance authors.",
      author: "Sarah Johnson",
      date: "2024-01-25",
      category: "Writing Tips",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=250&fit=crop"
    },
    {
      id: 2,
      title: "Trending Romance Tropes in 2024",
      excerpt: "Discover the hottest romance tropes that are captivating readers this year. From enemies-to-lovers to fake dating scenarios.",
      author: "Emma Wilson",
      date: "2024-01-22",
      category: "Trends",
      readTime: "7 min read",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop"
    },
    {
      id: 3,
      title: "Building Emotional Tension in Your Stories",
      excerpt: "Master the art of creating emotional tension that keeps readers turning pages. Tips and techniques from experienced authors.",
      author: "Michael Chen",
      date: "2024-01-20",
      category: "Writing Tips",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=250&fit=crop"
    },
    {
      id: 4,
      title: "Character Development Masterclass",
      excerpt: "Deep dive into creating multi-dimensional characters that leap off the page and into readers' hearts.",
      author: "Lisa Rodriguez",
      date: "2024-01-18",
      category: "Character Development",
      readTime: "8 min read",
      image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=250&fit=crop"
    },
    {
      id: 5,
      title: "The Psychology of Romance Readers",
      excerpt: "Understanding what drives romance readers and how to connect with your target audience effectively.",
      author: "Dr. Amanda Foster",
      date: "2024-01-15",
      category: "Psychology",
      readTime: "10 min read",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=250&fit=crop"
    },
    {
      id: 6,
      title: "Writing Dialogue That Sizzles",
      excerpt: "Techniques for creating conversations that crackle with tension and reveal character depth.",
      author: "James Parker",
      date: "2024-01-12",
      category: "Writing Tips",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop"
    }
  ];

  const handleReadMore = (postId: number) => {
    router.push(`/blog/${postId}`);
  };

  return (
    <>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="container mx-auto px-4 py-16 pb-32">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
              <h1 className="text-4xl font-bold text-foreground mb-4">Where AI brings story writing to life</h1>
              <p className="text-muted-foreground text-lg">
                How can we help? If you have any questions related to AI content detection, Plagiarism Checking or Readability please let us know.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-card border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                  onClick={() => handleReadMore(post.id)}
                >
                  <div className="aspect-[16/9] overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center gap-4 mb-3">
                      <Badge 
                        variant="outline" 
                        className="border-pink-200 text-pink-700 bg-pink-50"
                      >
                        {post.category}
                      </Badge>
                      <span className="text-sm text-muted-foreground">{post.readTime}</span>
                      <span className="text-sm text-muted-foreground">{new Date(post.date).toLocaleDateString()}</span>
                    </div>
                    
                    <h2 className="text-xl font-semibold mb-3 hover:text-purple-600 transition-colors line-clamp-2">
                      {post.title}
                    </h2>
                    
                    <p className="text-muted-foreground mb-4 line-clamp-3">{post.excerpt}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {post.author}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReadMore(post.id);
                          }}
                        >
                          Read More
                          <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="text-center mt-12">
              <Button 
                variant="outline" 
                size="lg"
                className="text-purple-600 border-purple-200 hover:bg-purple-50"
                onClick={() => {
                  // Handle load more logic here
                  toast.info('Load more functionality would be implemented here');
                }}
              >
                Load More Posts
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Blog;
