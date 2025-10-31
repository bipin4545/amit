'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CommentSection from '@/components/CommentSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, ArrowLeft, Clock, Share2, Facebook, Twitter, Linkedin, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const BlogPost = () => {
  const params = useParams();
  const id = params.id;
  const router = useRouter();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

  // Mock blog post data - in a real app, this would be fetched based on the ID
  const blogPost = {
    id: parseInt(Array.isArray(id) ? id[0] : id || '1'),
    title: "The Art of Writing Compelling Romance Characters",
    content: `# Creating Characters That Readers Fall In Love With

Romance readers are drawn to stories through the characters they meet on the page. Whether it's the brooding hero with a mysterious past or the strong-willed heroine who challenges everything he believes, compelling characters are the heart of every great romance novel.

## Understanding Character Motivation

Every character needs a driving force - something that gets them out of bed in the morning and keeps them awake at night. This motivation should be:

- **Personal and emotional** - Connect to their deepest fears or desires
- **Clear and understandable** - Readers should immediately grasp what drives them
- **Challenging to achieve** - Create obstacles that force growth

## The Art of Character Flaws

Perfect characters are boring characters. Your protagonists need flaws that:

### Make them relatable
Real people have insecurities, make mistakes, and have blind spots. Your characters should too.

### Create conflict
Internal struggles are just as important as external ones. A character who's afraid of commitment meeting someone who makes them want to stay is instant tension.

### Allow for growth
The best character arcs show transformation. Your hero who starts closed-off should learn to trust by the end.

## Building Chemistry

The spark between romantic leads doesn't happen by accident. It's crafted through:

- **Opposing goals** - They want different things but need each other to succeed
- **Verbal sparring** - Witty banter reveals intelligence and creates sexual tension
- **Shared vulnerabilities** - Moments of openness create intimacy

## Character Backstory

Not every detail of your character's past needs to appear on the page, but you should know:

- What shaped their worldview
- Their biggest regret
- What they're most proud of
- Their secret fear

This knowledge informs how they react to every situation in your story.

## Dialogue That Reveals Character

Every line of dialogue should serve multiple purposes:

- Advance the plot
- Reveal character
- Create or resolve tension
- Sound natural to that specific character

Remember: people don't always say what they mean, especially when their heart is on the line.

## The Supporting Cast

Don't neglect your secondary characters. They should:

- Have their own goals and motivations
- Challenge or support your protagonists in meaningful ways
- Feel like real people, not plot devices

## Conclusion

Creating compelling romance characters is about understanding human nature - our desires, fears, and the lengths we'll go to for love. When you create characters that feel real, flawed, and worth rooting for, readers will follow them anywhere.

The best romance characters stay with readers long after the last page is turned. They're the ones we think about during quiet moments, the ones we wish we could meet in real life, and the ones who make us believe in love again.
    `,
    author: "Sarah Johnson",
    date: "2024-01-25",
    category: "Writing Tips",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&h=400&fit=crop"
  };

  const handleSocialShare = (platform: string) => {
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

  return (
    <React.Fragment>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="container mx-auto px-4 py-16 pb-32">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <Button
                variant="ghost"
                onClick={() => router.back()}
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
                      <span className="text-sm text-muted-foreground">{new Date(blogPost.date).toLocaleDateString()}</span>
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
                      {new Date(blogPost.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {blogPost.readTime}
                    </div>
                  </div>
                </div>

                {/* Featured Image */}
                <div className="mb-8">
                  <img
                    src={blogPost.image}
                    alt={blogPost.title}
                    className="w-full h-64 md:h-80 object-cover rounded-lg shadow-md"
                  />
                </div>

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
