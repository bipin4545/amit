'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Heart, Reply, Flag } from 'lucide-react';
import { toast } from 'sonner';

interface Comment {
  id: number;
  author: string;
  content: string;
  likes: number;
  timestamp: string;
  replies?: Comment[];
}

const CommentSection = ({ user, isUserLoading }: { user?: any, isUserLoading?: boolean }) => {
  const [comments, setComments] = useState<Comment[]>([
    {
      id: 1,
      author: "BookLover123",
      content: "This story is absolutely amazing! The character development is incredible.",
      likes: 12,
      timestamp: "2 hours ago",
      replies: [
        {
          id: 2,
          author: "StoryFan",
          content: "I totally agree! Can't wait for the next chapter.",
          likes: 3,
          timestamp: "1 hour ago"
        }
      ]
    },
    {
      id: 3,
      author: "RomanceReader",
      content: "The tension between the characters is perfect. This author knows how to keep us hooked!",
      likes: 8,
      timestamp: "4 hours ago"
    }
  ]);
  
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSubmitComment = () => {
    if (!user) {
      toast.error('Please login to post comments');
      return;
    }

    if (!newComment.trim()) return;
    
    const comment: Comment = {
      id: Date.now(),
      author: "You",
      content: newComment,
      likes: 0,
      timestamp: "Just now"
    };
    
    setComments([comment, ...comments]);
    setNewComment('');
  };

  const handleLike = (commentId: number) => {
    setComments(comments.map(comment => 
      comment.id === commentId 
        ? { ...comment, likes: comment.likes + 1 }
        : comment
    ));
  };

  const handleReply = (commentId: number) => {
    setReplyTo(replyTo === commentId ? null : commentId);
    setReplyText('');
  };

  const handleSubmitReply = (commentId: number) => {
    if (!user) {
      toast.error('Please login to post replies');
      return;
    }

    if (!replyText.trim()) return;
    
    const reply: Comment = {
      id: Date.now(),
      author: "You",
      content: replyText,
      likes: 0,
      timestamp: "Just now"
    };
    
    setComments(comments.map(comment => 
      comment.id === commentId 
        ? { 
            ...comment, 
            replies: [...(comment.replies || []), reply] 
          }
        : comment
    ));
    
    setReplyTo(null);
    setReplyText('');
    toast.success('Reply posted!');
  };

  const handleReport = (commentId: number) => {
    // In a real app, this would send a report to the server
    toast.success('Comment reported. Thank you for your feedback.');
  };

  return (
    <div className="mt-12 border-t pt-8">
      <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
        Comments ({comments.length})
      </h3>
      
      {/* Add Comment */}
      <div className="mb-8">
        {isUserLoading ? (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Checking authentication...
              </p>
            </div>
          </div>
        ) : user ? (
          <>
            <Textarea
              placeholder="Share your thoughts about this story..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="mb-4 border-purple-200 focus:border-purple-400"
              rows={3}
            />
            <Button 
              onClick={handleSubmitComment}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              Post Comment
            </Button>
          </>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className="text-gray-600 dark:text-gray-300 mb-2">
                <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p className="font-medium">Login to Comment</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Join the conversation! Login to share your thoughts about this story.
                </p>
              </div>
              <Button 
                onClick={() => window.location.href = '/auth/login'}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                Login to Comment
              </Button>
            </div>
          </div>
        )}
      </div>
      
      {/* Comments List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="flex items-start gap-3">
              <Avatar>
                <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  {comment.author.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-800">{comment.author}</span>
                  <span className="text-sm text-gray-500">{comment.timestamp}</span>
                </div>
                
                <p className="text-gray-700 mb-3">{comment.content}</p>
                
                <div className="flex items-center gap-4 text-sm">
                  <button 
                    onClick={() => handleLike(comment.id)}
                    className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <Heart className="h-4 w-4" />
                    <span>{comment.likes}</span>
                  </button>
                  
                  {user && (
                    <button 
                      onClick={() => handleReply(comment.id)}
                      className="flex items-center gap-1 text-gray-500 hover:text-purple-600 transition-colors"
                    >
                      <Reply className="h-4 w-4" />
                      Reply
                    </button>
                  )}
                  
                  <button 
                    onClick={() => handleReport(comment.id)}
                    className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <Flag className="h-4 w-4" />
                    Report
                  </button>
                </div>
                
                {/* Reply Input */}
                {replyTo === comment.id && user && (
                  <div className="mt-3 ml-8">
                    <Textarea
                      placeholder="Write a reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="mb-2 border-purple-200 focus:border-purple-400 text-sm"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleSubmitReply(comment.id)}
                        size="sm"
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                      >
                        Reply
                      </Button>
                      <Button 
                        onClick={() => setReplyTo(null)}
                        variant="outline"
                        size="sm"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-4 ml-6 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarFallback className="bg-gradient-to-r from-purple-400 to-pink-400 text-white text-xs">
                              {reply.author.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm text-gray-800">{reply.author}</span>
                              <span className="text-xs text-gray-500">{reply.timestamp}</span>
                            </div>
                            <p className="text-sm text-gray-700">{reply.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;
