'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CommentSection from '@/components/CommentSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, ArrowLeft, Clock, Share2, Facebook, Twitter, Linkedin, Copy, Loader2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  publishDate: string;
  category: string;
  coverImage?: string;
  featureImage?: string;
  readTime: string;
  views?: number;
}

const BlogPost = () => {
  const params = useParams();
  const slug = params.slug as string;
  const router = useRouter();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [blogPost, setBlogPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      loadBlogPost();
      // Increment views when post is loaded
      incrementViews();
    }
  }, [slug]);

  const incrementViews = async () => {
    if (!slug) return;
    try {
      const response = await fetch(`/api/blog/${slug}/view`, {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        if (data.views !== undefined) {
          setBlogPost((prev) => prev ? { ...prev, views: data.views } : null);
        }
      }
    } catch (error) {
      console.error('Failed to increment views:', error);
    }
  };

  const incrementViewsForPost = async (postId: string, postSlug: string) => {
    try {
      const response = await fetch(`/api/blog/${postSlug}/view`, {
        method: 'POST'
      });
      if (response.ok) {
        const data = await response.json();
        if (data.views !== undefined) {
          setBlogPost((prev) => prev ? { ...prev, views: data.views } : null);
        }
      }
    } catch (error) {
      console.error('Failed to increment views:', error);
    }
  };

  const loadBlogPost = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all posts and find the one with matching slug
      const response = await fetch('/api/admin/blog?status=published');
      
      if (!response.ok) {
        throw new Error('Failed to load blog post');
      }
      
      const data = await response.json();
      const posts = data.posts || [];
      
      // Find post by slug
      const post = posts.find((p: any) => p.slug === slug);
      
      if (!post) {
        throw new Error('Blog post not found');
      }

      // Calculate read time
      const wordsPerMinute = 200;
      const wordCount = (post.content || '').split(/\s+/).length;
      const minutes = Math.ceil(wordCount / wordsPerMinute);
      const readTime = `${minutes} min read`;

      const blogPostData = {
        id: post.id,
        slug: post.slug,
        title: post.title,
        content: post.content || '',
        excerpt: post.excerpt || '',
        author: post.author || 'Admin',
        publishDate: post.publishDate || post.publishedAt || new Date().toISOString(),
        category: post.category || 'Uncategorized',
        coverImage: post.coverImage || post.cover_image,
        featureImage: post.featureImage || post.feature_image,
        readTime,
        views: post.views || 0
      };
      
      setBlogPost(blogPostData);
      
      // Increment views after setting post data
      incrementViewsForPost(post.id, slug);
    } catch (err: any) {
      console.error('Error loading blog post:', err);
      setError(err.message || 'Failed to load blog post');
      toast.error('Failed to load blog post');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialShare = (platform: string) => {
    if (!blogPost) return;
    
    const url = window.location.href;
    const text = `Check out this blog post: ${blogPost.title}`;
    
    let shareUrl = '';
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
    }
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  const handleCopyLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
      setShareDialogOpen(false);
    } catch (err) {
      // Fallback for older browsers
      try {
        const textArea = document.createElement('textarea');
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success('Link copied to clipboard!');
        setShareDialogOpen(false);
      } catch (fallbackErr) {
        console.error('Failed to copy link:', fallbackErr);
        toast.error('Failed to copy link. Please copy the URL manually.');
      }
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
            <p className="text-muted-foreground">Loading blog post...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error || !blogPost) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error || 'Blog post not found'}</p>
            <Button onClick={() => router.push('/blog')}>Back to Blog</Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <React.Fragment>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="container mx-auto px-4 py-16 pb-32">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <Button
                variant="ghost"
                onClick={() => router.push('/blog')}
                className="mb-4 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </div>

            <div className="prose prose-lg max-w-none mb-12">
              <div className="border rounded-lg p-6 shadow-sm bg-white">
                {/* Article Header */}
                <div className="mb-8 pb-6 border-b">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <Badge 
                        variant="outline" 
                        className="border-pink-200 text-pink-700 bg-pink-50"
                      >
                        {blogPost.category}
                      </Badge>
                      <span className="text-sm text-muted-foreground">{blogPost.readTime}</span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(blogPost.publishDate).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="text-purple-600 border-purple-200 hover:bg-purple-50"
                      onClick={() => setShareDialogOpen(true)}
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                  </div>
                  
                  <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                    {blogPost.title}
                  </h1>
                  
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {blogPost.author}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(blogPost.publishDate).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {blogPost.readTime}
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {blogPost.views || 0} views
                    </div>
                  </div>
                </div>

                {/* Featured Image */}
                {(blogPost.coverImage || blogPost.featureImage) && (
                  <div className="mb-8">
                    <img
                      src={blogPost.coverImage || blogPost.featureImage}
                      alt={blogPost.title}
                      className="w-full h-64 md:h-80 object-cover rounded-lg shadow-md"
                      onError={(e) => {
                        // Hide image if it fails to load
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Article Content */}
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed font-serif text-lg">
                  {blogPost.content}
                </div>
              </div>
            </div>

            <div className="pt-8">
              <CommentSection />
            </div>
          </div>
        </div>
      </div>
      
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share this post</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center space-x-6 py-6">
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleSocialShare('twitter')}
              className="p-4 hover:bg-pink-50 border-pink-200"
            >
              <Twitter className="h-6 w-6 text-pink-500" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleSocialShare('facebook')}
              className="p-4 hover:bg-purple-50 border-purple-200"
            >
              <Facebook className="h-6 w-6 text-purple-600" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleSocialShare('linkedin')}
              className="p-4 hover:bg-indigo-50 border-indigo-200"
            >
              <Linkedin className="h-6 w-6 text-indigo-600" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleCopyLink}
              className="p-4 hover:bg-gray-100 border-gray-300"
            >
              <Copy className="h-6 w-6 text-gray-600" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Footer />
    </React.Fragment>
  );
};

export default BlogPost;
