'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Calendar, User, ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  image: string;
  category: string;
}

const BlogCarousel = () => {
  const router = useRouter();
  const [sectionContent, setSectionContent] = useState({
    title: "Latest from Our Blog",
    subtitle: "Insights, tips, and inspiration for writers and readers alike"
  });
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
    fetchBlogPosts();
    
    const handleContentUpdate = () => {
      fetchContent();
      fetchBlogPosts();
    };
    window.addEventListener('contentUpdated', handleContentUpdate);
    return () => window.removeEventListener('contentUpdated', handleContentUpdate);
  }, []);

  const fetchContent = async () => {
    try {
      const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (response.ok) {
        const data = await response.json();
        if (data.content?.blogCarousel) {
          setSectionContent(data.content.blogCarousel);
        }
      }
    } catch (error) {
      console.error('Error fetching blog carousel content:', error);
    }
  };

  const fetchBlogPosts = async () => {
    try {
      setLoading(true);
      
      // Fetch only published posts from API
      const response = await fetch('/api/admin/blog?status=published&limit=6');
      
      if (!response.ok) {
        throw new Error('Failed to load blog posts');
      }
      
      const data = await response.json();
      
      // Filter only published posts and map to frontend format
      const publishedPosts = (data.posts || [])
        .filter((post: any) => {
          const isPublished = post.status === 'published';
          const isNotDeleted = !post.isDeleted && !post.is_deleted;
          return isPublished && isNotDeleted;
        })
        .map((post: any) => ({
          id: post.id,
          slug: post.slug || post.id,
          title: post.title || 'Untitled Post',
          excerpt: post.excerpt || post.content?.substring(0, 150) + '...' || 'No excerpt available',
          author: post.author || 'Admin',
          date: post.publishDate || post.publishedAt || post.createdAt || new Date().toISOString(),
          image: post.coverImage || post.cover_image || post.featureImage || post.feature_image || 
                 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=250&fit=crop',
          category: post.category || 'Uncategorized'
        }))
        .sort((a: BlogPost, b: BlogPost) => {
          // Sort by publish date, newest first
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        })
        .slice(0, 6); // Limit to 6 posts for carousel
      
      setBlogPosts(publishedPosts);
    } catch (error) {
      console.error('Error fetching blog posts:', error);
      setBlogPosts([]); // Show empty state if error
    } finally {
      setLoading(false);
    }
  };

  const handleReadBlog = (postSlug: string) => {
    router.push(`/blog/${postSlug}`);
  };

  return (
    <section className="py-20 bg-white dark:bg-gray-900 transition-colors duration-200">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {sectionContent.title}
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            {sectionContent.subtitle}
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
              <p className="text-muted-foreground">Loading blog posts...</p>
            </div>
          ) : blogPosts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground mb-4">No blog posts available yet.</p>
              <Button 
                variant="outline" 
                onClick={() => router.push('/blog')}
              >
                Visit Our Blog
              </Button>
            </div>
          ) : (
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
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 h-full cursor-pointer"
                    onClick={() => handleReadBlog(post.slug)}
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
                        <span className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium">
                          {post.category}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-bold mb-3 text-gray-800 dark:text-gray-100 line-clamp-2 hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
                        {post.title}
                      </h3>
                      
                      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">{post.excerpt}</p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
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
                          handleReadBlog(post.slug);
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
          )}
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
