'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { User, ArrowRight, Loader2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  publishDate: string;
  category: string;
  coverImage?: string;
  featureImage?: string;
  status: string;
  views?: number;
}

const Blog = () => {
  const router = useRouter();
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBlogPosts();
  }, []);

  const loadBlogPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch only published posts from API
      const response = await fetch('/api/admin/blog?status=published');
      
      if (!response.ok) {
        throw new Error('Failed to load blog posts');
      }
      
      const data = await response.json();
      
      console.log('Blog posts API response:', data);
      console.log('Posts count:', data.posts?.length || 0);
      
      // Filter only published posts and map to frontend format
      const publishedPosts = (data.posts || [])
        .filter((post: any) => {
          const isPublished = post.status === 'published';
          const isNotDeleted = !post.isDeleted && !post.is_deleted;
          console.log('Post filter:', { 
            id: post.id, 
            title: post.title, 
            status: post.status, 
            isDeleted: post.isDeleted, 
            is_deleted: post.is_deleted,
            passes: isPublished && isNotDeleted 
          });
          return isPublished && isNotDeleted;
        })
        .map((post: any) => ({
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt || post.content?.substring(0, 150) + '...' || 'No excerpt available',
          author: post.author || 'Admin',
          publishDate: post.publishDate || post.publishedAt || post.createdAt || new Date().toISOString(),
          category: post.category || 'Uncategorized',
          coverImage: post.coverImage || post.cover_image,
          featureImage: post.featureImage || post.feature_image,
          status: post.status,
          views: post.views || 0
        }))
        .sort((a: BlogPost, b: BlogPost) => {
          // Sort by publish date, newest first
          return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
        });
      
      setBlogPosts(publishedPosts);
    } catch (err: any) {
      console.error('Error loading blog posts:', err);
      setError(err.message || 'Failed to load blog posts');
      toast.error('Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  const handleReadMore = (postSlug: string) => {
    router.push(`/blog/${postSlug}`);
  };

  const calculateReadTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
            <p className="text-muted-foreground">Loading blog posts...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadBlogPosts}>Try Again</Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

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

            {blogPosts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg mb-4">No blog posts available yet.</p>
                <p className="text-muted-foreground">Check back soon for new content!</p>
              </div>
            ) : (
              <>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {blogPosts.map((post) => (
                    <article
                      key={post.id}
                      className="bg-card border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                      onClick={() => handleReadMore(post.slug)}
                    >
                      {(post.coverImage || post.featureImage) && (
                        <div className="aspect-[16/9] overflow-hidden">
                          <img
                            src={post.coverImage || post.featureImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              // Hide image if it fails to load
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                      
                      <div className="p-6">
                        <div className="flex items-center gap-4 mb-3 flex-wrap">
                          <Badge 
                            variant="outline" 
                            className="border-pink-200 text-pink-700 bg-pink-50"
                          >
                            {post.category}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(post.publishDate).toLocaleDateString()}
                          </span>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Eye className="h-3 w-3" />
                            <span>{post.views || 0}</span>
                          </div>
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
                                handleReadMore(post.slug);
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
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Blog;
