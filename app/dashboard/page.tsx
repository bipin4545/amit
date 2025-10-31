'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BookOpen,
  Zap,
  TrendingUp,
  Calendar,
  Crown,
  Star,
  Clock,
  Target,
  Award,
  BarChart3,
  Users,
  Heart,
  RefreshCw,
  Loader
} from 'lucide-react';
import { AuthManager } from '@/lib/auth';
import { CreditManager } from '@/lib/credit-system';

const Dashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(typeof window !== 'undefined' ? AuthManager.getCurrentUser() : null); // Handle SSR
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const [stats, setStats] = useState({
    totalStories: 0,
    creditsUsed: 0,
    creditsRemaining: 0,
    subscriptionPlan: 'Free',
    storiesThisMonth: 0,
    avgRating: 0,
    totalViews: 0,
    daysActive: 0,
    followers: 0,
    following: 0,
    totalLikes: 0
  });

  const [recentStories, setRecentStories] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Function to load user stats with real-time updates
  const loadUserStats = async () => {
    const currentUser = AuthManager.getCurrentUser();
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    setUser(currentUser); // Update user state if needed

    // Load user statistics
    const creditsRemaining = CreditManager.getCredits();
    const subscription = CreditManager.getSubscription();

    // Mock data - in real app this would come from API
    setStats({
      totalStories: 12,
      creditsUsed: Math.max(0, (subscription?.credits || 50) - creditsRemaining),
      creditsRemaining: creditsRemaining,
      subscriptionPlan: subscription?.name || 'Free',
      storiesThisMonth: 3,
      avgRating: 4.7,
      totalViews: 1247,
      daysActive: 28,
      followers: 247, // Mock follower count
      following: 89,  // Mock following count
      totalLikes: 523 // Mock total likes
    });

    // Mock recent stories
    setRecentStories([
      {
        id: 1,
        title: "The CEO's Secret Desire",
        createdAt: "2024-01-20",
        views: 245,
        rating: 4.8,
        status: "published",
        likes: 67
      },
      {
        id: 2,
        title: "Midnight Rendezvous",
        createdAt: "2024-01-18",
        views: 189,
        rating: 4.6,
        status: "published",
        likes: 45
      },
      {
        id: 3,
        title: "Forbidden Office Romance",
        createdAt: "2024-01-15",
        views: 312,
        rating: 4.9,
        status: "draft",
        likes: 23
      }
    ]);

    // Update last updated timestamp
    setLastUpdated(new Date());
    setIsLoading(false); // Set loading to false after data is loaded
  };

  // Real-time refresh function
  const refreshDashboard = async () => {
    setIsRefreshing(true);
    await loadUserStats();
    setTimeout(() => setIsRefreshing(false), 1000); // Show refresh animation
  };

  useEffect(() => {
    // Check if we're in browser environment
    if (typeof window === 'undefined') {
      return;
    }

    // Check authentication first
    if (!AuthManager.isAuthenticated()) {
      router.push('/auth?mode=signin');
      return;
    }

    loadUserStats();

    // Set up real-time updates every 30 seconds
    const interval = setInterval(() => {
      loadUserStats();
    }, 30000); // 30 seconds

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [router]);

  // Show loading while checking authentication and loading data
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // If not authenticated after loading, show login message
  if (!user || !AuthManager.isAuthenticated()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Please log in to view your dashboard</h1>
            <Button onClick={() => router.push('/auth?mode=signin')}>Sign In</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                Welcome back, {user.name}!
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Here's an overview of your creative journey on SmutStoryFinder
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
              <Button
                onClick={refreshDashboard}
                disabled={isRefreshing}
                variant="outline"
                className="flex items-center gap-2 hover:bg-purple-50 dark:hover:bg-purple-900/20"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Stories */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Stories</CardTitle>
                <BookOpen className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalStories}</div>
                <p className="text-xs text-muted-foreground">
                  +2 from last month
                </p>
              </CardContent>
            </Card>

            {/* Followers */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Followers</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.followers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  +12 this week
                </p>
              </CardContent>
            </Card>

            {/* Total Likes */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
                <Heart className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalLikes.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  +45 this week
                </p>
              </CardContent>
            </Card>

            {/* Credits Remaining */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Credits Left</CardTitle>
                <Zap className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.creditsRemaining}</div>
                <Progress
                  value={((stats.creditsRemaining / (CreditManager.getSubscription()?.credits || 50)) * 100)}
                  className="mt-2"
                />
              </CardContent>
            </Card>
          </div>

          {/* Secondary Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Total Views */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  +12% from last month
                </p>
              </CardContent>
            </Card>

            {/* Average Rating */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
                <Star className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.avgRating}/5</div>
                <div className="flex mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${i < Math.floor(stats.avgRating) ? 'text-orange-500 fill-current' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Following */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Following</CardTitle>
                <Users className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.following}</div>
                <p className="text-xs text-muted-foreground">
                  Writers you follow
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Subscription Status */}
          <Card className="mb-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Crown className="h-6 w-6 text-purple-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {stats.subscriptionPlan} Plan
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {stats.subscriptionPlan === 'Free' ? 'Upgrade for more credits and features' : 'Enjoy unlimited creativity!'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={stats.subscriptionPlan === 'Free' ? 'secondary' : 'default'} className="mb-1">
                    {stats.subscriptionPlan}
                  </Badge>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {stats.creditsRemaining} credits remaining
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Stories */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Stories
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentStories.map((story) => (
                    <div key={story.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{story.title}</h4>
                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(story.createdAt).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {story.views} views
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {story.likes} likes
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={story.status === 'published' ? 'default' : 'secondary'} className="text-xs">
                          {story.status}
                        </Badge>
                        <Button size="sm" variant="ghost" onClick={() => router.push(`/story/${story.id}`)}>
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-4" variant="outline" onClick={() => router.push('/library')}>
                  View All Stories
                </Button>
              </CardContent>
            </Card>

            {/* Activity & Goals */}
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Monthly Goal */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Monthly Stories Goal</span>
                      <span className="text-sm text-gray-500">{stats.storiesThisMonth}/10</span>
                    </div>
                    <Progress value={(stats.storiesThisMonth / 10) * 100} className="h-2" />
                  </div>

                  {/* Credit Usage */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Credits Used This Month</span>
                      <span className="text-sm text-gray-500">{stats.creditsUsed}/{(CreditManager.getSubscription()?.credits || 50)}</span>
                    </div>
                    <Progress value={((stats.creditsUsed / (CreditManager.getSubscription()?.credits || 50)) * 100)} className="h-2" />
                  </div>

                  {/* Achievements */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Award className="h-4 w-4 text-yellow-500" />
                      Achievements
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>First Story Published</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>100 Views Milestone</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                        <span>500 Views Milestone (Coming Soon)</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">Quick Actions</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500" onClick={() => router.push('/create')}>
                        Create Story
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => router.push('/library')}>
                        View Library
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
