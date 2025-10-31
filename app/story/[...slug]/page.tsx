'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import CommentSection from '@/components/CommentSection';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Eye, Heart, Share2, Facebook, Twitter, MessageCircle, Copy, Mail, UserPlus, Bookmark } from 'lucide-react';
import { toast } from 'sonner';

const StoryReader = () => {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug.join('/') : params.slug as string;
  const router = useRouter();
  const [story, setStory] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const loadStory = async () => {
      try {
        if (!slug || slug.trim() === '') {
          console.log('Invalid slug provided');
          return;
        }
        
        const publishedStories = JSON.parse(localStorage.getItem('publishedStories') || '[]');
        const { findStoryBySlug } = await import('../../../lib/slug-utils');
        let foundStory = findStoryBySlug(publishedStories, slug);

        if (!foundStory) {
          const savedStories = [
            {
              id: 1,
              title: "The CEO's Secret Desire",
              author: "Anonymous",
              createdAt: "2024-01-20",
              views: 1245,
              likes: 89,
              coverImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=96&h=192&fit=crop&crop=center",
              preview: "When ambitious marketing director Sarah meets the mysterious new CEO...",
              expanded: false,
              content: "The elevator stopped on the thirty-eighth floor, and in walked a man who commanded attention without saying a word. Tall, with dark hair that looked like he'd run his fingers through it, and eyes the color of storm clouds, he was undeniably magnetic. His tailored suit fit him perfectly, speaking of power and success.\n\n'Going up?' he asked, his voice a low rumble that sent shivers down Sarah's spine.\n\nShe nodded, suddenly finding it difficult to speak. There was something familiar about him, but she couldn't place where she might have seen him before."
            },
            {
              id: 2,
              title: "Midnight in Paris",
              author: "RomanceWriter",
              createdAt: "2024-01-18",
              views: 892,
              likes: 67,
              coverImage: "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=96&h=192&fit=crop&crop=center",
              preview: "A chance encounter in the City of Love leads to an unforgettable night...",
              expanded: false,
              content: "The streets of Paris glowed under the soft light of vintage street lamps. Emma walked alone, her heels clicking against the cobblestones as she made her way back to her hotel. The wine from dinner had left her feeling bold, adventurous in a way she'd never felt before.\n\nThat's when she saw him – a figure silhouetted against the glow of a café window, sketching the night scene with practiced strokes. Something about the way he moved, the concentration on his face, drew her closer."
            },
            {
              id: 3,
              title: "The Forbidden Professor",
              author: "Anonymous",
              createdAt: "2024-01-15",
              views: 2103,
              likes: 156,
              coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=96&h=192&fit=crop&crop=center",
              preview: "Graduate student Emma never expected her thesis advisor to be so...",
              expanded: false,
              content: "Professor James Harrison was everything Emma had heard and more. Brilliant, demanding, and undeniably attractive in a way that made focusing on her research nearly impossible. The late nights in his office, working on his thesis, had become both a blessing and a curse.\n\n'You're distracted tonight,' he observed, looking up from the papers spread across his desk. His dark eyes met hers, and Emma felt her breath catch."
            }
          ];
          foundStory = findStoryBySlug(savedStories, slug);
        }

        if (foundStory) {
          setStory(foundStory);
          setLikes(foundStory.likes || 0);

          try {
            const likedStories = JSON.parse(localStorage.getItem('likedStories') || '[]');
            setIsLiked(likedStories.includes(foundStory.id));
          } catch (error) {
            console.error('Error parsing likedStories:', error);
            setIsLiked(false);
          }

          try {
            const followedAuthors = JSON.parse(localStorage.getItem('followedAuthors') || '[]');
            setIsFollowing(followedAuthors.includes(foundStory.author));
          } catch (error) {
            console.error('Error parsing followedAuthors:', error);
            setIsFollowing(false);
          }

          try {
            const bookmarkedStories = JSON.parse(localStorage.getItem('bookmarkedStories') || '[]');
            setIsBookmarked(bookmarkedStories.includes(foundStory.id));
          } catch (error) {
            console.error('Error parsing bookmarkedStories:', error);
            setIsBookmarked(false);
          }
        }
      } catch (error) {
        console.error('Error loading story:', error);
      }
    };

    if (slug) {
      loadStory();
    }
  }, [slug]);

  const handleLike = () => {
    if (!story || !story.id) {
      console.error('No story available to like');
      return;
    }

    const newIsLiked = !isLiked;
    const newLikes = newIsLiked ? likes + 1 : likes - 1;

    setIsLiked(newIsLiked);
    setLikes(newLikes);

    // Update localStorage
    try {
      const likedStories = JSON.parse(localStorage.getItem('likedStories') || '[]');
      if (newIsLiked) {
        if (!likedStories.includes(story.id)) {
          likedStories.push(story.id);
        }
      } else {
        const index = likedStories.indexOf(story.id);
        if (index > -1) {
          likedStories.splice(index, 1);
        }
      }
      localStorage.setItem('likedStories', JSON.stringify(likedStories));

      // Update story likes in publishedStories if applicable
      const publishedStories = JSON.parse(localStorage.getItem('publishedStories') || '[]');
      const updatedStories = publishedStories.map((s: any) =>
        s.id === story.id ? { ...s, likes: newLikes } : s
      );
      localStorage.setItem('publishedStories', JSON.stringify(updatedStories));

      toast.success(newIsLiked ? 'Story liked!' : 'Like removed');
    } catch (error) {
      console.error('Error updating likes:', error);
      toast.error('Failed to update like');
    }
  };

  const handleFollow = () => {
    if (!story || !story.author) {
      console.error('No story available to follow');
      return;
    }

    const newIsFollowing = !isFollowing;
    setIsFollowing(newIsFollowing);

    try {
      const followedAuthors = JSON.parse(localStorage.getItem('followedAuthors') || '[]');
      if (newIsFollowing) {
        if (!followedAuthors.includes(story.author)) {
          followedAuthors.push(story.author);
        }
      } else {
        const index = followedAuthors.indexOf(story.author);
        if (index > -1) {
          followedAuthors.splice(index, 1);
        }
      }
      localStorage.setItem('followedAuthors', JSON.stringify(followedAuthors));
      toast.success(newIsFollowing ? `Following ${story.author}!` : `Unfollowed ${story.author}`);
    } catch (error) {
      console.error('Error updating follow status:', error);
      toast.error('Failed to update follow');
    }
  };

  const handleBookmark = () => {
    if (!story || !story.id) {
      console.error('No story available to bookmark');
      return;
    }

    const newIsBookmarked = !isBookmarked;
    setIsBookmarked(newIsBookmarked);

    try {
      const bookmarkedStories = JSON.parse(localStorage.getItem('bookmarkedStories') || '[]');
      if (newIsBookmarked) {
        if (!bookmarkedStories.includes(story.id)) {
          bookmarkedStories.push(story.id);
        }
      } else {
        const index = bookmarkedStories.indexOf(story.id);
        if (index > -1) {
          bookmarkedStories.splice(index, 1);
        }
      }
      localStorage.setItem('bookmarkedStories', JSON.stringify(bookmarkedStories));
      toast.success(newIsBookmarked ? 'Story bookmarked!' : 'Bookmark removed');
    } catch (error) {
      console.error('Error updating bookmark status:', error);
      toast.error('Failed to update bookmark');
    }
  };

  const handleShare = () => {
    if (!story) {
      toast.error('No story to share');
      return;
    }
    setShowShareDialog(true);
  };

  const handleSocialShare = (platform: string) => {
    if (!story) return;

    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(story.title);
    const text = encodeURIComponent(story.content.substring(0, 100) + '...');

    let shareUrl = '';

    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${title}&url=${url}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${title}%20${url}`;
        break;
      case 'copy':
        navigator.clipboard?.writeText(window.location.href)
          .then(() => toast.success('Link copied to clipboard!'))
          .catch(() => {
            alert(`Share this link: ${window.location.href}`);
            toast.success('Link ready to share!');
          });
        setShowShareDialog(false);
        return;
      case 'email':
        shareUrl = `mailto:?subject=${title}&body=${text}%0A%0A${url}`;
        break;
      default:
        return;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
    setShowShareDialog(false);
  };

  if (!story) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Story not found</h1>
            <Button onClick={() => router.push('/')}>Go back to home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={() => router.push('/')}
            variant="ghost"
            className="mb-6 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <article className="bg-card border rounded-lg overflow-hidden shadow-lg">
            <div className="aspect-[2/1] overflow-hidden">
              <img
                src={story.coverImage}
                alt={story.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>by {story.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleFollow}
                    variant="outline"
                    size="sm"
                    className={`text-xs ${isFollowing ? 'bg-purple-50 border-purple-200 text-purple-700' : 'border-gray-200 hover:bg-purple-50'}`}
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  <Button
                    onClick={handleBookmark}
                    variant="ghost"
                    size="sm"
                    className={`text-xs ${isBookmarked ? 'text-purple-600' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>

              <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {story.title}
              </h1>

              <div className="flex items-center justify-between mb-8 pb-6 border-b">
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span>{story.views?.toLocaleString()} views</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleLike}
                      className="flex items-center gap-1 hover:text-red-600 transition-colors"
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-red-500'}`} />
                      <span>{likes?.toLocaleString()} likes</span>
                    </button>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  onClick={handleShare}
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>

              <div className="prose prose-lg max-w-none">
                <div className="text-gray-800 leading-relaxed text-lg whitespace-pre-wrap">
                  {story.content}
                </div>
              </div>

              <CommentSection />
            </div>
          </article>
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share this story</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-4 py-4">
            <button
              onClick={() => handleSocialShare('facebook')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Facebook className="h-8 w-8 text-blue-600" />
              <span className="text-sm font-medium">Facebook</span>
            </button>

            <button
              onClick={() => handleSocialShare('twitter')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Twitter className="h-8 w-8 text-blue-400" />
              <span className="text-sm font-medium">Twitter</span>
            </button>

            <button
              onClick={() => handleSocialShare('whatsapp')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-green-50 transition-colors"
            >
              <MessageCircle className="h-8 w-8 text-green-600" />
              <span className="text-sm font-medium">WhatsApp</span>
            </button>

            <button
              onClick={() => handleSocialShare('copy')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Copy className="h-8 w-8 text-gray-600" />
              <span className="text-sm font-medium">Copy Link</span>
            </button>

            <button
              onClick={() => handleSocialShare('email')}
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Mail className="h-8 w-8 text-red-600" />
              <span className="text-sm font-medium">Email</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StoryReader;
