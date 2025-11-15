'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  FileText,
  Settings,
  BarChart3,
  Shield,
  LogOut,
  BookOpen,
  PenTool,
  TrendingUp,
  Activity,
  Home,
  Menu,
  X,
  MessageSquare
} from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [stats, setStats] = React.useState<{
    totalUsers: number;
    totalStories: number;
    totalBlogPosts: number;
  }>({
    totalUsers: 0,
    totalStories: 0,
    totalBlogPosts: 0
  });

  // Format number for badge display
  const formatBadgeNumber = (num: number): string => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  // Load stats for sidebar badges
  React.useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await fetch('/api/admin/stats');
        if (response.ok) {
          const data = await response.json();
          setStats({
            totalUsers: data.overview?.totalUsers || 0,
            totalStories: data.overview?.totalStories || 0,
            totalBlogPosts: data.overview?.totalBlogPosts || 0
          });
        }
      } catch (error) {
        console.error('Error loading stats for sidebar:', error);
      }
    };

    loadStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to top when route changes
  React.useEffect(() => {
    // Small delay to ensure page is rendered
    const timer = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
    return () => clearTimeout(timer);
  }, [pathname]);

  const adminMenuItems = [
    {
      title: 'Dashboard',
      icon: BarChart3,
      href: '/admin',
      description: 'Overview & Analytics',
      badge: null
    },
    {
      title: 'Users',
      icon: Users,
      href: '/admin/users',
      description: 'User Management',
      badge: stats.totalUsers > 0 ? formatBadgeNumber(stats.totalUsers) : null
    },
    {
      title: 'Stories',
      icon: FileText,
      href: '/admin/stories',
      description: 'Content Moderation',
      badge: stats.totalStories > 0 ? formatBadgeNumber(stats.totalStories) : null
    },
    {
      title: 'Blog CMS',
      icon: PenTool,
      href: '/admin/blog',
      description: 'Blog Management',
      badge: stats.totalBlogPosts > 0 ? formatBadgeNumber(stats.totalBlogPosts) : null
    },
    {
      title: 'Messages',
      icon: MessageSquare,
      href: '/admin/messages',
      description: 'Contact Messages',
      badge: null
    },
    {
      title: 'Content',
      icon: FileText,
      href: '/admin/content',
      description: 'Frontend Content',
      badge: null
    },
    {
      title: 'Analytics',
      icon: TrendingUp,
      href: '/admin/analytics',
      description: 'Detailed Reports',
      badge: null
    },
    {
      title: 'Activity',
      icon: Activity,
      href: '/admin/activity',
      description: 'System Logs',
      badge: null
    },
    {
      title: 'Settings',
      icon: Settings,
      href: '/admin/settings',
      description: 'System Config',
      badge: null
    }
  ];

  const handleLogout = () => {
    // For now, just redirect to home
    router.push('/');
  };

  const isActive = (href: string) => pathname === href;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 overflow-x-hidden">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          variant="outline"
          size="sm"
          className="bg-white/90 backdrop-blur-sm border-purple-300 shadow-lg hover:bg-white"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Container for Sidebar and Main Content */}
      <div className="flex min-h-screen">
      {/* Sidebar */}
      <div className={`
          fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white/95 backdrop-blur-xl border-r border-purple-200 shadow-2xl transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:relative lg:flex-shrink-0
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-center h-16 sm:h-20 px-4 sm:px-6 border-b border-purple-200 bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 flex-shrink-0">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-white truncate">Admin Panel</h1>
                <p className="text-purple-100 text-xs sm:text-sm truncate">Story AI Hub</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 sm:px-4 py-4 sm:py-6 space-y-2 overflow-y-auto overscroll-contain">
            {adminMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <button
                  key={item.href}
                  onClick={() => {
                    // Scroll to top before navigation
                    window.scrollTo({ top: 0, behavior: 'instant' });
                    router.push(item.href);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-3 sm:py-4 text-left rounded-xl transition-all duration-200 group
                    ${active
                      ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-purple-50 hover:shadow-md'
                    }
                  `}
                >
                  <div className={`
                    p-2 rounded-lg transition-colors
                    ${active
                      ? 'bg-white/20'
                      : 'bg-purple-100 group-hover:bg-pink-100'
                    }
                  `}>
                    <Icon className={`h-5 w-5 ${active ? 'text-white' : 'text-purple-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`font-medium truncate ${active ? 'text-white' : 'text-gray-900'}`}>
                      {item.title}
                    </div>
                    <div className={`text-sm truncate ${active ? 'text-purple-100' : 'text-gray-500'}`}>
                      {item.description}
                    </div>
                  </div>
                  {item.badge && (
                    <Badge
                      className={`
                        text-xs px-2 py-1
                        ${item.badge === 'New'
                          ? 'bg-green-500 hover:bg-green-600'
                          : 'bg-purple-200 text-purple-700'
                        }
                      `}
                    >
                      {item.badge}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-purple-200 flex-shrink-0 mt-auto">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full flex items-center gap-3 justify-center py-3 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
        <div className="flex-1 min-h-screen lg:ml-0">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            <div className="w-full">
          {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
