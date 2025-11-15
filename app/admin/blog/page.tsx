'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Calendar,
  User,
  Tag,
  Save,
  X,
  FileText,
  Clock,
  Globe,
  Lock,
  Upload,
  Image as ImageIcon,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import dynamic from 'next/dynamic';

const QuillEditor = dynamic(() => import('@/components/QuillEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] border rounded-lg p-4 bg-gray-50 flex items-center justify-center animate-pulse">
      <p>Loading editor...</p>
    </div>
  ),
});

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  author: string;
  status: 'draft' | 'published' | 'scheduled';
  publishDate: string;
  tags: string[];
  category: string;
  featured: boolean;
  views: number;
  likes: number;
  coverImage?: string;
  featureImage?: string;
}

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  postCount: number;
}

interface BlogPostFormData {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string;
  author: string;
  featured: boolean;
  status: 'draft' | 'published' | 'scheduled';
  publishDate: string;
  coverImage: string;
}

export default function AdminBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);

  // Default categories
  const defaultCategories = [
    'Technology',
    'Business',
    'Health & Fitness',
    'Education',
    'Entertainment',
    'Travel',
    'Food & Cooking',
    'Lifestyle',
    'Sports',
    'Science'
  ];

  // Form state
  const [formData, setFormData] = useState<BlogPostFormData>({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    category: '',
    tags: '',
    author: '',
    featured: false,
    status: 'draft',
    publishDate: '',
    coverImage: ''
  });

  // Image upload state
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showSEOAnalysis, setShowSEOAnalysis] = useState(false);

  // Load blog data from API
  const loadBlogData = useCallback(async (statusOverride?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      const statusToUse = statusOverride !== undefined ? statusOverride : statusFilter;
      if (statusToUse !== 'all') params.append('status', statusToUse);

      console.log('Loading blog data with params:', {
        search: searchTerm,
        category: selectedCategory,
        status: statusToUse,
        url: `/api/admin/blog?${params.toString()}`
      });

      const response = await fetch(`/api/admin/blog?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        console.log('API Response:', data);
        console.log('Posts in response:', data.posts);
        console.log('Draft posts in response:', data.posts?.filter((p: any) => p.status === 'draft')?.length || 0);
        console.log('Categories in response:', data.categories);
        
        if (data.posts && Array.isArray(data.posts)) {
          console.log('Setting posts in state:', data.posts.length);
          const draftCount = data.posts.filter((p: any) => p.status === 'draft').length;
          const publishedCount = data.posts.filter((p: any) => p.status === 'published').length;
          console.log(`Posts breakdown - Drafts: ${draftCount}, Published: ${publishedCount}`);
          console.log('All post statuses:', data.posts.map((p: any) => ({ id: p.id, title: p.title, status: p.status })));
          setPosts(data.posts);
          console.log('Posts state updated successfully');
        } else {
          console.warn('No posts in API response or posts is not an array');
          setPosts([]);
        }
        
        if (data.categories && Array.isArray(data.categories)) {
          setCategories(data.categories);
          console.log('Categories loaded:', data.categories.length);
        } else {
          console.warn('No categories in API response');
          setCategories([]);
        }
      } else {
        const errorText = await response.text();
        console.warn('API returned non-OK status:', response.status, errorText);
        setPosts([]);
        setCategories([]);
      }
    } catch (error) {
      console.error('Error loading blog data:', error);
      setPosts([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategory, statusFilter]);

  useEffect(() => {
    // Scroll to top on mount (only on client)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    loadBlogData();
  }, [loadBlogData]);

  // Reload data when filters change
  useEffect(() => {
    if (!showCreateForm) {
      console.log('useEffect triggered - reloading data with filters:', { searchTerm, selectedCategory, statusFilter });
      loadBlogData();
    }
  }, [searchTerm, selectedCategory, statusFilter, showCreateForm, loadBlogData]);

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesStatus = statusFilter === 'all' || post.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Debug: Log posts and filtered posts
  useEffect(() => {
    console.log('=== POSTS DEBUG ===');
    console.log('Total posts loaded:', posts.length);
    console.log('Draft posts in array:', posts.filter(p => p.status === 'draft').length);
    console.log('Published posts in array:', posts.filter(p => p.status === 'published').length);
    console.log('Current status filter:', statusFilter);
    console.log('Filtered posts count:', filteredPosts.length);
    if (posts.length > 0) {
      console.log('All post statuses:', posts.map(p => ({ id: p.id, title: p.title, status: p.status })));
    }
    if (filteredPosts.length > 0) {
      console.log('Filtered post statuses:', filteredPosts.map(p => ({ id: p.id, title: p.title, status: p.status })));
    }
    console.log('===================');
  }, [posts, statusFilter, filteredPosts]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Generate slug from title
  const generateSlug = (title: string): string => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  // Validate content - check if it's not just empty HTML
  const isContentEmpty = (content: string): boolean => {
    if (!content || !content.trim()) return true;
    // Remove HTML tags and check if there's actual text
    const textContent = content.replace(/<[^>]*>/g, '').trim();
    return textContent.length === 0;
  };

  // SEO Analysis Functions
  const stripHTML = (html: string): string => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  };

  const getWordCount = (text: string): number => {
    const cleanText = stripHTML(text);
    if (!cleanText) return 0;
    return cleanText.split(/\s+/).filter(word => word.length > 0).length;
  };

  const getReadingTime = (wordCount: number): number => {
    const wordsPerMinute = 200;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  const analyzeSEO = () => {
    const title = formData.title.trim();
    const content = formData.content;
    const excerpt = formData.excerpt.trim();
    const slug = formData.slug.trim();

    const contentText = stripHTML(content);
    const wordCount = getWordCount(content);
    const readingTime = getReadingTime(wordCount);

    // Title analysis
    const titleLength = title.length;
    const titleScore = titleLength >= 30 && titleLength <= 60 ? 100 : 
                      titleLength >= 20 && titleLength <= 70 ? 70 : 
                      titleLength > 0 ? 40 : 0;

    // Meta description (excerpt) analysis
    const excerptLength = excerpt.length;
    const excerptScore = excerptLength >= 120 && excerptLength <= 160 ? 100 :
                        excerptLength >= 100 && excerptLength <= 180 ? 70 :
                        excerptLength > 0 ? 40 : 0;

    // Content length analysis
    const contentScore = wordCount >= 300 ? 100 :
                        wordCount >= 200 ? 80 :
                        wordCount >= 100 ? 60 :
                        wordCount > 0 ? 30 : 0;

    // Slug analysis
    const slugScore = slug.length > 0 && slug.length <= 50 ? 100 : 
                     slug.length > 0 ? 70 : 0;

    // Keyword analysis (basic - check if title words appear in content)
    const titleWords = title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const contentLower = contentText.toLowerCase();
    const keywordMatches = titleWords.filter(word => contentLower.includes(word)).length;
    const keywordScore = titleWords.length > 0 ? 
                        Math.min(100, (keywordMatches / titleWords.length) * 100) : 0;

    // Image analysis
    const hasImage = !!formData.coverImage;
    const imageScore = hasImage ? 100 : 50;

    // Overall SEO Score
    const overallScore = Math.round(
      (titleScore * 0.25) +
      (excerptScore * 0.20) +
      (contentScore * 0.25) +
      (slugScore * 0.10) +
      (keywordScore * 0.15) +
      (imageScore * 0.05)
    );

    // Suggestions
    const suggestions: string[] = [];
    
    if (titleLength < 30) {
      suggestions.push(`Title is too short (${titleLength} chars). Aim for 30-60 characters.`);
    } else if (titleLength > 60) {
      suggestions.push(`Title is too long (${titleLength} chars). Keep it under 60 characters.`);
    }

    if (excerptLength === 0) {
      suggestions.push('Add a meta description (excerpt) for better SEO (120-160 characters).');
    } else if (excerptLength < 120) {
      suggestions.push(`Meta description is too short (${excerptLength} chars). Aim for 120-160 characters.`);
    } else if (excerptLength > 160) {
      suggestions.push(`Meta description is too long (${excerptLength} chars). Keep it under 160 characters.`);
    }

    if (wordCount < 300) {
      suggestions.push(`Content is too short (${wordCount} words). Aim for at least 300 words for better SEO.`);
    }

    if (slug.length === 0) {
      suggestions.push('Add a URL-friendly slug for better SEO.');
    }

    if (!hasImage) {
      suggestions.push('Add a cover image to improve engagement and SEO.');
    }

    if (titleWords.length > 0 && keywordMatches < titleWords.length * 0.5) {
      suggestions.push('Include keywords from your title in the content for better SEO.');
    }

    return {
      overallScore,
      title: {
        length: titleLength,
        score: titleScore,
        status: titleLength >= 30 && titleLength <= 60 ? 'good' : titleLength > 0 ? 'warning' : 'error'
      },
      excerpt: {
        length: excerptLength,
        score: excerptScore,
        status: excerptLength >= 120 && excerptLength <= 160 ? 'good' : excerptLength > 0 ? 'warning' : 'error'
      },
      content: {
        wordCount,
        readingTime,
        score: contentScore,
        status: wordCount >= 300 ? 'good' : wordCount >= 100 ? 'warning' : 'error'
      },
      slug: {
        length: slug.length,
        score: slugScore,
        status: slug.length > 0 && slug.length <= 50 ? 'good' : slug.length > 0 ? 'warning' : 'error'
      },
      keywords: {
        matches: keywordMatches,
        total: titleWords.length,
        score: keywordScore,
        status: keywordMatches >= titleWords.length * 0.5 ? 'good' : 'warning'
      },
      image: {
        hasImage,
        score: imageScore,
        status: hasImage ? 'good' : 'warning'
      },
      suggestions
    };
  };

  const seoAnalysis = analyzeSEO();

  const handleCreatePost = () => {
    setFormData({
      title: '',
      slug: '',
      content: '',
      excerpt: '',
      category: '',
      tags: '',
      author: '',
      featured: false,
      status: 'draft',
      publishDate: '',
      coverImage: ''
    });
    setCoverImageFile(null);
    setCoverImagePreview('');
    setEditingPost(null);
    setShowCreateForm(true);
  };

  const handleEditPost = (post: BlogPost) => {
    setFormData({
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      category: post.category,
      tags: post.tags.join(', '),
      author: post.author || '',
      featured: post.featured,
      status: post.status,
      publishDate: post.publishDate,
      coverImage: post.coverImage || ''
    });
    setCoverImagePreview(post.coverImage || '');
    setCoverImageFile(null);
    setEditingPost(post);
    setShowCreateForm(true);
  };

  // Upload image to Supabase Storage
  const uploadImage = async (file: File, type: 'cover' | 'feature'): Promise<string | null> => {
    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await fetch('/api/admin/blog/upload-image', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - browser will set it with boundary for FormData
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      const isJson = contentType && contentType.includes('application/json');

      if (response.ok) {
        if (!isJson) {
          const text = await response.text();
          console.error('Image upload error: Expected JSON but got:', contentType, text.substring(0, 200));
          toast.error('Image upload failed: Server returned invalid response format');
          return null;
        }
        
        const data = await response.json();
        if (data.url) {
          return data.url;
        } else {
          console.error('Image upload error: No URL in response', data);
          toast.error('Failed to upload image: No URL returned from server');
          return null;
        }
      } else {
        // Try to parse error response
        let errorMessage = 'Unknown error';
        const status = response.status;
        const statusText = response.statusText;
        
        try {
          const errorText = await response.text();
          console.log('Error response text:', errorText.substring(0, 500));
          console.log('Error response status:', status, statusText);
          console.log('Content-Type:', contentType);
          
          if (errorText && errorText.trim()) {
            // Check if response is HTML (error page) - this is the main issue
            if (errorText.trim().startsWith('<!DOCTYPE') || errorText.trim().startsWith('<html') || !isJson) {
              errorMessage = `API endpoint error (${status}): The server returned an HTML page instead of JSON. This usually means the API route is not found or there's a server error.`;
              console.error('Image upload error: API returned HTML page instead of JSON');
              console.error('Response preview:', errorText.substring(0, 500));
              toast.error(`Image upload failed: Server error (${status}). Check console for details.`);
              return null;
            }
            
            try {
              const error = JSON.parse(errorText);
              console.log('Parsed error object:', error);
              
                // Try multiple error message fields
              errorMessage = error.error || error.message || error.details || error.msg || error.description || `Server error: ${status}`;
              
              toast.error(`Image upload failed: ${errorMessage}`);
            } catch (parseError) {
              // Not JSON but also not HTML
              if (errorText.length < 500) {
                errorMessage = errorText;
              } else {
                errorMessage = `Server error: ${status} ${statusText || 'Unknown error'}`;
              }
              console.error('Image upload error (non-JSON):', errorText.substring(0, 200));
              toast.error(`Image upload failed: ${errorMessage}`);
            }
          } else {
            // Empty response - use status code
            errorMessage = `Server error: ${status} ${statusText || 'No status text'}`;
            console.error('Image upload error: Empty response', status, statusText);
            toast.error(`Image upload failed: ${errorMessage}`);
          }
        } catch (parseError) {
          errorMessage = `Server error: ${status} ${statusText || 'Failed to read response'}`;
          console.error('Image upload error: Failed to parse error response', parseError);
          toast.error(`Image upload failed: ${errorMessage}`);
        }
        
        // Return null to indicate failure
        console.error('Image upload failed:', status, errorMessage);
        return null;
      }
    } catch (error: any) {
      console.error('Error uploading image:', error);
      // Don't alert, just return null - let the calling function handle it gracefully
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;
          setCoverImageFile(file);
          setCoverImagePreview(preview);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please select a valid image file');
    }
  };

  const handleSavePost = async (saveAsStatus?: 'draft' | 'published') => {
    // Validate title
    if (!formData.title || !formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    // Validate author
    if (!formData.author || !formData.author.trim()) {
      toast.error('Author is required');
      return;
    }

    // Validate content
    if (!formData.content || isContentEmpty(formData.content)) {
      toast.error('Content is required. Please add some content to your blog post.');
      return;
    }

    // Use slug as-is, or generate from title only if completely empty
    let finalSlug = formData.slug.trim();
    if (!finalSlug && formData.title.trim()) {
      // Only auto-generate if slug is completely empty and title exists
      finalSlug = generateSlug(formData.title);
    } else if (finalSlug) {
      // Ensure slug is URL-friendly if user provided one
      finalSlug = generateSlug(finalSlug);
    }

    // Determine the status to use
    const finalStatus = saveAsStatus || formData.status;
    console.log('handleSavePost called with:', { saveAsStatus, formDataStatus: formData.status, finalStatus });

    try {
      setLoading(true);
      const tags = formData.tags.split(',').map(t => t.trim()).filter(t => t);
      
      // Upload image first (optional - continue even if upload fails)
      let coverImageUrl = formData.coverImage;

      if (coverImageFile) {
        try {
          const uploadedUrl = await uploadImage(coverImageFile, 'cover');
          if (uploadedUrl) {
            coverImageUrl = uploadedUrl;
          } else {
            // Image upload failed, but continue without image
            toast.warning('Cover image upload failed. Saving post without cover image.');
            console.warn('Cover image upload failed, continuing without image');
          }
        } catch (error) {
          // Image upload error, but continue without image
          console.error('Cover image upload error:', error);
          toast.warning('Cover image upload failed. Saving post without cover image.');
        }
      }
      
      if (editingPost) {
        // Update existing post
        const response = await fetch('/api/admin/blog', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            postId: editingPost.id,
            action: 'update',
            data: {
              title: formData.title.trim(),
              slug: finalSlug,
      content: formData.content,
              excerpt: formData.excerpt.trim(),
              category: formData.category || defaultCategories[0],
              tags: tags,
              author: formData.author.trim(),
              status: finalStatus,
              featured: formData.featured,
              publishDate: formData.publishDate,
              coverImage: coverImageUrl
            }
          })
        });

        if (response.ok) {
          const result = await response.json();
          console.log('Post updated successfully:', result);
          toast.success('Post updated successfully');
          // Reset form
          setFormData({
            title: '',
            slug: '',
            content: '',
            excerpt: '',
            category: '',
            tags: '',
            author: '',
            featured: false,
            status: 'draft',
            publishDate: '',
            coverImage: ''
          });
          setCoverImageFile(null);
          setCoverImagePreview('');
          await loadBlogData();
          setShowCreateForm(false);
          setEditingPost(null);
          // Reset status filter to show the updated post
          setStatusFilter('all');
        } else {
          // Try to get error message from response
          let errorMessage = 'Failed to update post';
          try {
            const errorText = await response.text();
            console.error('Update post error response:', errorText);
            
            // Check if it's JSON
            try {
              const errorData = JSON.parse(errorText);
              errorMessage = errorData.details || errorData.message || errorData.error || errorMessage;
              console.error('Update post error data:', errorData);
            } catch (e) {
              // Not JSON, might be HTML or plain text
              if (errorText.length < 200) {
                errorMessage = errorText;
              } else {
                errorMessage = `Server error: ${response.status} ${response.statusText}`;
              }
            }
          } catch (e) {
            console.error('Failed to read error response:', e);
            errorMessage = `Server error: ${response.status} ${response.statusText || 'Unknown error'}`;
          }
          
          console.error('Update post failed:', {
            status: response.status,
            statusText: response.statusText,
            errorMessage
          });
          toast.error('Failed to update post: ' + errorMessage);
        }
      } else {
        // Create new post
        const postData = {
          title: formData.title.trim(),
          slug: finalSlug,
            content: formData.content,
          excerpt: formData.excerpt.trim(),
          category: formData.category || defaultCategories[0],
            tags: tags,
          author: formData.author.trim(),
          status: finalStatus,
      featured: formData.featured,
          publishDate: formData.publishDate || (finalStatus === 'published' ? new Date().toISOString().slice(0, 16) : ''),
          coverImage: coverImageUrl
        };
        console.log('Creating post with data:', postData);
        console.log('Post status being sent:', finalStatus);
        
        const response = await fetch('/api/admin/blog', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(postData)
        });

        if (response.ok) {
          const result = await response.json();
          console.log('Post created successfully:', result);
          console.log('Post status in response:', result.status || result.data?.status);
          console.log('Expected status:', finalStatus);
          toast.success(`Post ${finalStatus === 'published' ? 'published' : 'saved as draft'} successfully`);
          
          // Reset form first
          setFormData({
            title: '',
            slug: '',
            content: '',
            excerpt: '',
            category: '',
            tags: '',
            author: '',
            featured: false,
            status: 'draft',
            publishDate: '',
            coverImage: ''
          });
          setCoverImageFile(null);
          setCoverImagePreview('');
          
          // Close form first
          setShowCreateForm(false);
          setEditingPost(null);
          
          // Set status filter and manually reload - this ensures draft posts show up
          if (finalStatus === 'draft') {
            console.log('Setting status filter to draft and reloading...');
            // Set filter first
            setStatusFilter('draft');
            // Use a small delay to ensure state updates, then reload
            setTimeout(async () => {
              console.log('Reloading with draft filter...');
              const result = await loadBlogData('draft');
              console.log('Reload completed. Checking posts...');
              // Force another reload after a short delay to ensure fresh data
              setTimeout(async () => {
                console.log('Second reload to ensure fresh data...');
                await loadBlogData('draft');
              }, 300);
            }, 150);
          } else {
            setStatusFilter('all');
            setTimeout(async () => {
              await loadBlogData('all');
            }, 150);
          }
        } else {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.details || errorData.error || 'Failed to create post';
          console.error('Create post error:', errorData);
          toast.error('Failed to create post: ' + errorMessage);
        }
      }
    } catch (error) {
      console.error('Error saving post:', error);
      toast.error('Error saving post: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (confirm('Are you sure you want to delete this blog post?')) {
      try {
        setLoading(true);
        const response = await fetch('/api/admin/blog', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            postId,
            action: 'delete'
          })
        });

        if (response.ok) {
          toast.success('Post deleted successfully');
          await loadBlogData();
        } else {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.error || errorData.details || 'Failed to delete post';
          toast.error('Failed to delete post: ' + errorMessage);
        }
      } catch (error) {
        console.error('Error deleting post:', error);
        toast.error('Error deleting post: ' + (error instanceof Error ? error.message : 'Unknown error'));
      } finally {
        setLoading(false);
      }
    }
  };

  const handleStatusChange = async (postId: string, newStatus: 'draft' | 'published' | 'scheduled') => {
    try {
      setLoading(true);
      const action = newStatus === 'published' ? 'publish' : 'unpublish';
      
      console.log('handleStatusChange called:', { postId, newStatus, action });
      
      const requestBody = {
        postId,
        action,
        data: { status: newStatus }
      };
      
      console.log('Sending PATCH request:', requestBody);
      
      const response = await fetch('/api/admin/blog', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', response.status, response.statusText);

      if (response.ok) {
        const result = await response.json();
        console.log('Status change successful:', result);
        console.log('Updated post status:', result.post?.status);
        console.log('Updated post ID:', result.post?.id);
        
        // Force reload blog data after a short delay to ensure database is updated
        setTimeout(async () => {
          await loadBlogData();
        }, 500);
        
        toast.success(`Post ${newStatus === 'published' ? 'published' : 'unpublished'} successfully!`);
      } else {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || errorData.details || errorData.message || 'Failed to update post status';
        console.error('Failed to update status - Full error:', {
          status: response.status,
          statusText: response.statusText,
          errorData
        });
        toast.error(`Failed to update post status: ${errorMessage}`);
      }
    } catch (error: any) {
      console.error('Error updating status - Exception:', {
        message: error.message,
        stack: error.stack,
        error
      });
      toast.error('Error updating status: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {editingPost ? 'Edit Blog Post' : 'Create New Blog Post'}
              </h1>
              <p className="text-gray-600 mt-1">
                {editingPost ? 'Update your blog post content' : 'Write and publish engaging blog content'}
              </p>
            </div>
            <Button
              onClick={() => setShowCreateForm(false)}
              variant="outline"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => {
                        const newTitle = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          title: newTitle
                        }));
                      }}
                      placeholder="Enter blog post title"
                      className="text-lg"
                      maxLength={200}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.title.length}/200 characters
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="slug">Slug</Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => {
                        const newSlug = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          slug: newSlug
                        }));
                      }}
                      placeholder="url-friendly-slug"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      URL-friendly version of your title (optional)
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="excerpt">Excerpt</Label>
                    <Textarea
                      id="excerpt"
                      value={formData.excerpt}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          excerpt: e.target.value
                        }));
                      }}
                      placeholder="Brief description of the post"
                      rows={3}
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.excerpt.length}/500 characters - A short summary that appears in blog listings
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="content">Content *</Label>
                    <QuillEditor
                      key={editingPost?.id || 'new-post'}
                      value={formData.content}
                      onChange={(value) => {
                        setFormData((prev) => ({
                          ...prev,
                          content: value
                        }));
                      }}
                      placeholder="Write your blog post content here..."
                    />
                  </div>

                  {/* SEO Analysis Tool */}
                  <div className="border rounded-lg p-4 bg-gradient-to-br from-blue-50 to-purple-50">
                    <button
                      type="button"
                      onClick={() => setShowSEOAnalysis(!showSEOAnalysis)}
                      className="w-full flex items-center justify-between text-left"
                    >
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">SEO Analysis</h3>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          seoAnalysis.overallScore >= 80 ? 'bg-green-100 text-green-800' :
                          seoAnalysis.overallScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          Score: {seoAnalysis.overallScore}/100
                        </div>
                      </div>
                      {showSEOAnalysis ? (
                        <ChevronUp className="h-5 w-5 text-gray-600" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-600" />
                      )}
                    </button>

                    {showSEOAnalysis && (
                      <div className="mt-4 space-y-4">
                        {/* Overall Score */}
                        <div className="bg-white rounded-lg p-4 border">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-700">Overall SEO Score</span>
                            <span className={`text-2xl font-bold ${
                              seoAnalysis.overallScore >= 80 ? 'text-green-600' :
                              seoAnalysis.overallScore >= 60 ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              {seoAnalysis.overallScore}/100
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className={`h-2.5 rounded-full ${
                                seoAnalysis.overallScore >= 80 ? 'bg-green-600' :
                                seoAnalysis.overallScore >= 60 ? 'bg-yellow-600' :
                                'bg-red-600'
                              }`}
                              style={{ width: `${seoAnalysis.overallScore}%` }}
                            />
                          </div>
                        </div>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-2 gap-4">
                          {/* Title */}
                          <div className="bg-white rounded-lg p-3 border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Title</span>
                              {seoAnalysis.title.status === 'good' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </div>
                            <div className="text-xs text-gray-600">
                              {seoAnalysis.title.length} chars
                              {seoAnalysis.title.length < 30 && ' (too short)'}
                              {seoAnalysis.title.length > 60 && ' (too long)'}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Optimal: 30-60 characters
                            </div>
                          </div>

                          {/* Meta Description */}
                          <div className="bg-white rounded-lg p-3 border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Meta Description</span>
                              {seoAnalysis.excerpt.status === 'good' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </div>
                            <div className="text-xs text-gray-600">
                              {seoAnalysis.excerpt.length} chars
                              {seoAnalysis.excerpt.length > 0 && seoAnalysis.excerpt.length < 120 && ' (too short)'}
                              {seoAnalysis.excerpt.length > 160 && ' (too long)'}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Optimal: 120-160 characters
                            </div>
                          </div>

                          {/* Content Length */}
                          <div className="bg-white rounded-lg p-3 border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Content</span>
                              {seoAnalysis.content.status === 'good' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </div>
                            <div className="text-xs text-gray-600">
                              {seoAnalysis.content.wordCount} words
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              ~{seoAnalysis.content.readingTime} min read
                            </div>
                          </div>

                          {/* Slug */}
                          <div className="bg-white rounded-lg p-3 border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Slug</span>
                              {seoAnalysis.slug.status === 'good' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </div>
                            <div className="text-xs text-gray-600">
                              {seoAnalysis.slug.length > 0 ? `${seoAnalysis.slug.length} chars` : 'Not set'}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              URL-friendly slug
                            </div>
                          </div>

                          {/* Keywords */}
                          <div className="bg-white rounded-lg p-3 border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Keywords</span>
                              {seoAnalysis.keywords.status === 'good' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </div>
                            <div className="text-xs text-gray-600">
                              {seoAnalysis.keywords.matches}/{seoAnalysis.keywords.total} in content
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Title keywords match
                            </div>
                          </div>

                          {/* Image */}
                          <div className="bg-white rounded-lg p-3 border">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">Image</span>
                              {seoAnalysis.image.status === 'good' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              )}
                            </div>
                            <div className="text-xs text-gray-600">
                              {seoAnalysis.image.hasImage ? 'Cover image added' : 'No image'}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Improves engagement
                            </div>
                          </div>
                        </div>

                        {/* Suggestions */}
                        {seoAnalysis.suggestions.length > 0 && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <h4 className="font-medium text-yellow-900 mb-2 flex items-center gap-2">
                              <AlertCircle className="h-4 w-4" />
                              Suggestions for Improvement
                            </h4>
                            <ul className="space-y-1">
                              {seoAnalysis.suggestions.map((suggestion: string, index: number) => (
                                <li key={index} className="text-sm text-yellow-800 flex items-start gap-2">
                                  <span className="text-yellow-600 mt-0.5">•</span>
                                  <span>{suggestion}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {seoAnalysis.suggestions.length === 0 && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center gap-2 text-green-800">
                              <CheckCircle className="h-5 w-5" />
                              <span className="font-medium">Great! Your content is well optimized for SEO.</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Cover Image */}
                  <div>
                    <Label>Cover Image</Label>
                    <p className="text-sm text-gray-500 mb-2">Main image displayed at the top of the post (Recommended: 1200x630px)</p>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                      {coverImagePreview ? (
                        <div className="relative">
                          <img 
                            src={coverImagePreview} 
                            alt="Cover preview" 
                            className="w-full h-64 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2"
                            onClick={() => {
                              setCoverImageFile(null);
                              setCoverImagePreview('');
                              setFormData((prev) => ({
                                ...prev,
                                coverImage: ''
                              }));
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-600 mb-2">Upload cover image</p>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageSelect(file);
                            }}
                            className="hidden"
                            id="cover-image-upload"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById('cover-image-upload')?.click()}
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Choose Image
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Settings Section */}
                  <div className="border-t pt-6 mt-6">
                    <h3 className="text-lg font-semibold mb-4">Settings</h3>
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <select
                          id="category"
                          value={formData.category}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            category: e.target.value
                          }));
                        }}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                          <option value="">Select category</option>
                          {defaultCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                          {categories && categories.length > 0 && categories.filter(cat => !defaultCategories.includes(cat.name)).map(cat => (
                              <option key={cat.id} value={cat.name}>{cat.name}</option>
                          ))}
                        </select>
                      </div>

                    <div className="mt-4">
                      <Label htmlFor="author">Author *</Label>
                      <Input
                        id="author"
                        value={formData.author}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            author: e.target.value
                          }));
                        }}
                        placeholder="Enter author name"
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Name of the blog post author
                      </p>
                    </div>

                    <div className="mt-4">
                      <Label htmlFor="tags">Tags (comma-separated)</Label>
                      <Input
                        id="tags"
                        value={formData.tags}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            tags: e.target.value
                          }));
                        }}
                        placeholder="tag1, tag2, tag3"
                        className="mt-1"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Separate multiple tags with commas. Tags help users find your content.
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 mt-4">
                      <Switch
                        id="featured"
                        checked={formData.featured}
                        onCheckedChange={(checked) => {
                          setFormData((prev) => ({
                            ...prev,
                            featured: checked
                          }));
                        }}
                      />
                      <Label htmlFor="featured">Featured Post</Label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
                <Button
                  onClick={() => setShowCreateForm(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                {editingPost ? (
                  // When editing, show single Update button
                <Button
                    onClick={() => handleSavePost()}
                    disabled={!formData.title.trim() || isContentEmpty(formData.content) || uploadingImage || loading}
                    className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {uploadingImage || loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {uploadingImage ? 'Uploading...' : 'Saving...'}
                    </>
                  ) : (
                    <>
                  <Save className="h-4 w-4 mr-2" />
                        Update Post
                    </>
                  )}
                </Button>
                ) : (
                  // When creating, show two buttons: Draft and Publish
                  <>
                    <Button
                      onClick={() => handleSavePost('draft')}
                      disabled={!formData.title.trim() || isContentEmpty(formData.content) || uploadingImage || loading}
                      variant="outline"
                      className="disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploadingImage || loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Save as Draft
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => handleSavePost('published')}
                      disabled={!formData.title.trim() || isContentEmpty(formData.content) || uploadingImage || loading}
                      className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploadingImage || loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Publishing...
                        </>
                      ) : (
                        <>
                          <Globe className="h-4 w-4 mr-2" />
                          Publish Post
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Blog CMS</h1>
            <p className="text-gray-600 mt-1">Manage your blog content and publications</p>
          </div>
          <Button onClick={handleCreatePost} className="bg-purple-600 hover:bg-purple-700 w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Posts</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? '...' : posts.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Globe className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Published</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? '...' : posts.filter(p => p.status === 'published').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Drafts</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? '...' : posts.filter(p => p.status === 'draft').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Tag className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Categories</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {loading ? '...' : categories.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Performance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                Content Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Eye className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Views</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {loading ? '...' : posts.reduce((sum, post) => sum + (post.views || 0), 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Likes</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {loading ? '...' : posts.reduce((sum, post) => sum + (post.likes || 0), 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-purple-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Avg Views per Post</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {loading ? '...' : posts.length > 0 
                          ? Math.round(posts.reduce((sum, post) => sum + (post.views || 0), 0) / posts.length).toLocaleString()
                          : '0'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Top Performing Posts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {loading ? (
                  <p className="text-gray-500 text-center py-4">Loading...</p>
                ) : posts.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No posts yet</p>
                ) : (
                  [...posts]
                    .sort((a, b) => (b.views || 0) - (a.views || 0))
                    .slice(0, 5)
                    .map((post, index) => (
                      <div key={post.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold text-purple-600">#{index + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{post.title}</p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {post.views || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <TrendingUp className="h-3 w-3" />
                                {post.likes || 0}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search posts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent w-full sm:w-auto"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent w-full sm:w-auto"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Posts List */}
        <Card>
          <CardHeader>
            <CardTitle>Blog Posts ({filteredPosts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <span className="ml-2 text-gray-600">Loading posts...</span>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No blog posts found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || selectedCategory !== 'all' || statusFilter !== 'all'
                    ? 'Try adjusting your filters'
                    : 'Get started by creating your first blog post'}
                </p>
                {!searchTerm && selectedCategory === 'all' && statusFilter === 'all' && (
                  <Button onClick={handleCreatePost} className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Post
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map((post) => (
                  <div key={post.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                          <FileText className="h-6 w-6 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-gray-900">{post.title}</h3>
                            {post.featured && (
                              <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {post.author}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {post.publishDate || 'Not published'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {post.views} views
                            </span>
                          </div>
                          <div className="flex gap-2 mb-2">
                            <Badge className={getStatusColor(post.status)}>
                              {post.status}
                            </Badge>
                            <Badge variant="outline">{post.category}</Badge>
                          </div>
                          <div className="flex gap-1">
                            {post.tags.slice(0, 3).map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {post.tags.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{post.tags.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditPost(post)}
                        title="Edit post"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>

                      {post.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(post.id, 'published')}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Globe className="h-4 w-4" />
                        </Button>
                      )}

                      {post.status === 'published' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(post.id, 'draft')}
                          className="text-gray-600 hover:text-gray-700"
                        >
                          <Lock className="h-4 w-4" />
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeletePost(post.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
  );
}
