'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, FileText, Eye, Trash2, Edit, Calendar, User, Globe, Lock, RefreshCw, Filter, Download, MoreVertical } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Story {
  id: string;
  title: string;
  author: string;
  publishDate: string;
  views: number;
  status: 'published' | 'draft' | 'archived';
  tags: string[];
  slug?: string;
}

// Mock data removed - using real API data from Supabase

export default function StoriesPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load stories from API
  const loadStories = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const response = await fetch(`/api/admin/stories?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        if (data.stories && Array.isArray(data.stories)) {
          // Transform API data to match component format
          const transformedStories = data.stories.map((story: any) => ({
            id: story.id || story._id || String(Date.now()),
            title: story.title || 'Untitled',
            author: story.author || 'Unknown',
            publishDate: story.publishDate || story.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            views: story.views || 0,
            status: story.status || (story.isPublic ? 'published' : 'draft'),
            tags: story.tags || [],
            slug: story.slug
          }));
          setStories(transformedStories);
        }
      } else {
        console.warn('API returned non-OK status:', response.status);
        setStories([]);
      }
    } catch (error) {
      console.error('Error loading stories:', error);
      setStories([]);
    } finally {
      setLoading(false);
    }
  };

  // Reload when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      loadStories();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter]);

  const filteredStories = stories.filter(story =>
    story.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    story.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStoryAction = async (storyId: string, action: string) => {
    try {
      setActionLoading(storyId);

      switch (action) {
        case 'View':
          // Navigate to story page using slug or fallback to ID
          const story = stories.find(s => s.id === storyId);
          const storyUrl = story?.slug ? `/story/${story.slug}` : `/story/${storyId}`;
          window.open(storyUrl, '_blank');
          break;

        case 'Edit':
          // Navigate to edit page
          window.location.href = `/edit/${storyId}`;
          break;

        case 'Publish':
          const publishResponse = await fetch('/api/admin/stories', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storyId,
              action: 'toggleVisibility',
              data: {}
            })
          });
          if (publishResponse.ok) {
            await loadStories();
          } else {
            alert('Failed to publish story');
          }
          break;

        case 'Unpublish':
          const unpublishResponse = await fetch('/api/admin/stories', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storyId,
              action: 'toggleVisibility',
              data: {}
            })
          });
          if (unpublishResponse.ok) {
            await loadStories();
          } else {
            alert('Failed to unpublish story');
          }
          break;

        case 'Delete':
          if (confirm('Are you sure you want to delete this story? This action cannot be undone.')) {
            const deleteResponse = await fetch('/api/admin/stories', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                storyId,
                action: 'delete',
                data: {}
              })
            });
            if (deleteResponse.ok) {
              await loadStories();
            } else {
              alert('Failed to delete story');
            }
          }
          break;

        case 'PermanentDelete':
          if (confirm('Are you sure you want to permanently delete this story? This action CANNOT be undone!')) {
            const permanentDeleteResponse = await fetch('/api/admin/stories', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                storyId,
                action: 'permanentDelete',
                data: {}
              })
            });
            if (permanentDeleteResponse.ok) {
              await loadStories();
            } else {
              alert('Failed to permanently delete story');
            }
          }
          break;

        default:
          console.log(`Action ${action} not implemented`);
      }
    } catch (error) {
      console.error('Error performing story action:', error);
      alert('Error performing action');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Story Management</h1>
          <p className="text-gray-600 mt-1">Manage published stories and content</p>
        </div>
        <Button 
          className="bg-purple-600 hover:bg-purple-700 w-full sm:w-auto"
          onClick={() => router.push('/create')}
        >
          <FileText className="h-4 w-4 mr-2" />
          Add New Story
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search stories by title or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={loadStories}
              disabled={loading}
              variant="outline"
              className="w-full md:w-auto"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stories List */}
      <Card>
        <CardHeader>
          <CardTitle>Stories ({filteredStories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <span className="ml-2 text-gray-600">Loading stories...</span>
            </div>
          ) : filteredStories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No stories found</h3>
              <p className="text-gray-600">
                {searchTerm ? 'Try adjusting your search' : 'No stories available'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredStories.map((story) => (
                <div key={story.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <FileText className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-1">{story.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {story.author}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {story.publishDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {story.views} views
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {story.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <Badge className={getStatusColor(story.status)}>
                      {story.status}
                    </Badge>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStoryAction(story.id, 'View')}
                        title="View story"
                        disabled={actionLoading === story.id}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStoryAction(story.id, 'Edit')}
                        title="Edit story"
                        disabled={actionLoading === story.id}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      {story.status === 'draft' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStoryAction(story.id, 'Publish')}
                          title="Publish story"
                          disabled={actionLoading === story.id}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Globe className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStoryAction(story.id, 'Unpublish')}
                          title="Unpublish story"
                          disabled={actionLoading === story.id}
                          className="text-yellow-600 hover:text-yellow-700"
                        >
                          <Lock className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStoryAction(story.id, 'Delete')}
                        title="Delete story"
                        disabled={actionLoading === story.id}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
