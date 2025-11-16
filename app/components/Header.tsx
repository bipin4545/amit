'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Heart, Menu, X, User as UserIcon, Sun, Moon, CreditCard, Crown, Zap, Lock } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
// Using full auth pages instead of modal dialog

// Import credit system
import { CreditManager, SUBSCRIPTION_PLANS, CREDIT_COSTS, type SubscriptionPlan } from '@/lib/credit-system';
import { AuthManager, type User } from '@/lib/auth';
import { PaymentManager } from '@/lib/payment';
import { supabase } from '@/lib/supabase/client';

const Header = () => {
  // Removed AuthDialog - using full pages instead
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSubscriptionMenu, setShowSubscriptionMenu] = useState(false);
  const [creditBalance, setCreditBalance] = useState(50); // Initialize with SSR-safe value
  const [subscriptionPlan, setSubscriptionPlan] = useState('Free'); // Initialize with SSR-safe value
  const [mounted, setMounted] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Handle hydration and authentication - run only on client
  useEffect(() => {
    setMounted(true);
    setHasMounted(true);
    
    // Check if dark mode is enabled
    if (typeof window !== 'undefined') {
      const savedDarkMode = localStorage.getItem('darkMode') === 'true';
      const isDark = savedDarkMode || document.documentElement.classList.contains('dark');
      setIsDarkMode(isDark);
      
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, []);

  // Separate effect for authentication to prevent infinite loops
  useEffect(() => {
    if (!hasMounted) return;
    
    const checkAuth = async () => {
      const user = await AuthManager.getCurrentUser();
      const isAuth = !!user;
      setIsLoggedIn(isAuth);
      setCurrentUser(user);
    };

    checkAuth();
  }, [hasMounted]); // Run only after mounting

  // Effect for loading credits and subscription from database when user changes
  useEffect(() => {
    if (hasMounted && isLoggedIn && currentUser) {
      const loadUserDataFromDatabase = async () => {
        try {
          // Get session token
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) {
            // Fallback to credit manager
            const credits = CreditManager.getCredits();
            const subscription = CreditManager.getSubscription();
            setCreditBalance(credits);
            setSubscriptionPlan(subscription.name);
            return;
          }

          // Fetch profile from database to get real credits and subscription
          const response = await fetch('/api/users/profile', {
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
            },
          });

          if (response.ok) {
            const data = await response.json();
            const profile = data.profile;
            
            if (profile) {
              // Update credits from database
              if (profile.credits !== undefined && profile.credits !== null) {
                setCreditBalance(profile.credits);
              } else {
                // Fallback to credit manager
      const credits = CreditManager.getCredits();
      setCreditBalance(credits);
              }

              // Update subscription plan from database
              if (profile.subscription_plan) {
                setSubscriptionPlan(profile.subscription_plan);
              } else {
                // Fallback to credit manager
                const subscription = CreditManager.getSubscription();
                setSubscriptionPlan(subscription.name);
              }
            } else {
              // Fallback to credit manager
              const credits = CreditManager.getCredits();
              const subscription = CreditManager.getSubscription();
              setCreditBalance(credits);
              setSubscriptionPlan(subscription.name);
            }
          } else {
            // Fallback to credit manager
            const credits = CreditManager.getCredits();
            const subscription = CreditManager.getSubscription();
            setCreditBalance(credits);
            setSubscriptionPlan(subscription.name);
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          // Fallback to credit manager
          const credits = CreditManager.getCredits();
          const subscription = CreditManager.getSubscription();
          setCreditBalance(credits);
          setSubscriptionPlan(subscription.name);
        }
      };

      loadUserDataFromDatabase();

      // Set up interval to refresh credits every 30 seconds
      const interval = setInterval(() => {
        loadUserDataFromDatabase();
      }, 30000);

      return () => clearInterval(interval);
    } else if (!isLoggedIn) {
      setCreditBalance(50);
      setSubscriptionPlan('Free');
    }
  }, [hasMounted, isLoggedIn, currentUser]); // Only depend on these stable values

  const navigationItems = [
    { name: 'Home', path: '/home' },
    { name: 'Create Story', path: '/create', requiresAuth: true },
    { name: 'Library', path: '/library' },
    { name: 'Explore', path: '/explore' },
    { name: 'Blog', path: '/blog' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
    { name: 'Changelog', path: '/changelog' }
  ];

  const isActive = useCallback((path: string) => pathname === path, [pathname]);

  const handleNavClick = useCallback((item: any) => {
    if (item.requiresAuth && !isLoggedIn) {
      router.push('/auth/login?redirectTo=' + encodeURIComponent(item.path));
      return;
    }
    try {
      router.push(item.path);
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error('Navigation error:', error);
      // Fallback: try to navigate with window.location
      window.location.href = item.path;
    }
  }, [isLoggedIn, router, setIsMobileMenuOpen]);

  // Removed handleAuthSuccess - not needed with full pages

  const toggleDarkMode = () => {
    if (!hasMounted) return;
    
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  };

  return (
    <>
      {/* Announcement Banner */}
      <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white text-center py-2 px-4 text-sm overflow-hidden">
        <div className="animate-pulse">
          <div className="container mx-auto">
            Welcome to SmutFinder Beta! If you encounter any issues please reach out to us at{' '}
            <a href="mailto:info@smutstoryfinder.ai" className="underline font-semibold">
              info@smutstoryfinder.ai
            </a>
          </div>
        </div>
      </div>

      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50 dark:bg-slate-900/95 dark:border-slate-800" suppressHydrationWarning>
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div 
              className="flex items-center cursor-pointer"
              onClick={() => router.push('/')}
            >
              <Image 
                src="/header-logo.webp" 
                alt="SmutStoryFinder.ai Logo" 
                width={250} 
                height={65}
                priority
                className="h-16 w-auto"
              />
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navigationItems.map((item) => (
                <Button
                  key={item.name}
                  variant={isActive(item.path) ? "default" : "ghost"}
                  onClick={() => handleNavClick(item)}
                  className={isActive(item.path) ? "bg-gradient-to-r from-pink-500 to-purple-600" : ""}
                  title={item.requiresAuth && !isLoggedIn ? 'Login required' : ''}
                >
                  {item.name}
                </Button>
              ))}
            </nav>

            <div className="flex items-center space-x-4">
              {/* Dark Mode Toggle */}
              {hasMounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleDarkMode}
                  className="dark:text-white"
                >
                  {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
              )}

              {/* Auth Buttons or User Menu */}
              {!isLoggedIn ? (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      router.push('/auth/login');
                    }}
                    className="dark:border-slate-600 dark:text-white"
                  >
                    Sign In
                  </Button>
                  <Button
                    onClick={() => {
                      router.push('/auth/register');
                    }}
                    className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
                  >
                    Sign Up
                  </Button>
                </div>
              ) : (
                <>
                  {/* Subscription Menu */}
                  <div className="relative" suppressHydrationWarning>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSubscriptionMenu(!showSubscriptionMenu)}
                      className="flex items-center gap-2 border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300 dark:hover:bg-purple-900/20"
                    >
                      <Zap className="h-4 w-4" />
                      {hasMounted ? (
                        <>
                          <span className="hidden sm:inline">{creditBalance} Credits</span>
                          <span className="sm:hidden">{creditBalance}</span>
                        </>
                      ) : (
                        <>
                          <span className="hidden sm:inline">50 Credits</span>
                          <span className="sm:hidden">50</span>
                        </>
                      )}
                    </Button>
                    {showSubscriptionMenu && (
                      <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-lg z-50">
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Subscription</h3>
                            <button 
                              onClick={() => setShowSubscriptionMenu(false)}
                              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Current Plan */}
                          <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-3 mb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Crown className="h-4 w-4 text-purple-600" />
                                <span className="font-medium text-gray-900 dark:text-white">Current Plan</span>
                              </div>
                              <span className="font-semibold text-purple-600 dark:text-purple-300 capitalize" suppressHydrationWarning>
                                {hasMounted ? subscriptionPlan : 'Free'}
                              </span>
                            </div>
                          </div>

                          {/* Current Balance */}
                          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-3 mb-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Zap className="h-5 w-5 text-purple-600" />
                                <span className="font-medium text-gray-900 dark:text-white">Credit Balance</span>
                              </div>
                              <span className="text-2xl font-bold text-purple-600 dark:text-purple-300" suppressHydrationWarning>
                                {hasMounted ? creditBalance : 50}
                              </span>
                            </div>
                          </div>

                          {/* Subscription Options */}
                          <div className="space-y-3">
                            {/* SmutFinder Plus */}
                            <div className="border border-purple-200 dark:border-purple-600 rounded-lg p-3 hover:border-purple-300 dark:hover:border-purple-500 transition-colors">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Crown className="h-4 w-4 text-purple-600" />
                                  <span className="font-semibold text-gray-900 dark:text-white">SmutFinder Plus</span>
                                </div>
                                <span className="text-purple-600 dark:text-purple-300 font-bold">$4.99/month</span>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                                • 50 stories per month<br/>
                                • Unlimited AI enhancements<br/>
                                • Priority support<br/>
                                • Custom characters
                              </p>
                              <div className="flex items-center justify-between">
                                <Button 
                                  size="sm" 
                                  className="bg-purple-600 hover:bg-purple-700 text-white"
                                  onClick={async () => {
                                    const currentPlan = CreditManager.getSubscription().id;
                                    if (currentPlan === 'plus') {
                                      toast.info('You are already on Plus plan!');
                                      return;
                                    }

                                    try {
                                      toast.info('Redirecting to checkout...');
                                      // Redirect to checkout page with plan parameter
                                      router.push(`/checkout?plan=plus`);
                                    } catch (error: any) {
                                      toast.error(error.message || 'Failed to redirect to checkout');
                                    }
                                  }}
                                >
                                  Purchase
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="text-xs border-purple-200 text-purple-600 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300"
                                  onClick={async () => {
                                    const currentPlan = CreditManager.getSubscription().id;
                                    if (currentPlan === 'plus') {
                                      toast.info('You are already on Plus plan!');
                                      return;
                                    }

                                    try {
                                      toast.info('Redirecting to annual checkout...');
                                      // Redirect to checkout page with plan parameter
                                      router.push(`/checkout?plan=plus&billing=annual`);
                                    } catch (error: any) {
                                      toast.error(error.message || 'Failed to redirect to checkout');
                                    }
                                  }}
                                >
                                  Save 20% - Go Annual
                                </Button>
                              </div>
                            </div>

                            {/* SmutFinder Premium */}
                            <div className="border border-pink-200 dark:border-pink-600 rounded-lg p-3 hover:border-pink-300 dark:hover:border-pink-500 transition-colors">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Crown className="h-4 w-4 text-pink-600" />
                                  <span className="font-semibold text-gray-900 dark:text-white">SmutFinder Premium</span>
                                </div>
                                <span className="text-pink-600 dark:text-pink-300 font-bold">$9.99/month</span>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                                • 150 stories per month<br/>
                                • Everything in Plus<br/>
                                • Advanced AI features<br/>
                                • Export stories<br/>
                                • VIP support & Beta access
                              </p>
                              <div className="flex items-center justify-between">
                                <Button 
                                  size="sm" 
                                  className="bg-pink-600 hover:bg-pink-700 text-white"
                                  onClick={async () => {
                                    const currentPlan = CreditManager.getSubscription().id;
                                    if (currentPlan === 'premium') {
                                      toast.info('You are already on Premium plan!');
                                      return;
                                    }

                                    try {
                                      toast.info('Redirecting to checkout...');
                                      // Redirect to checkout page with plan parameter
                                      router.push(`/checkout?plan=premium`);
                                    } catch (error: any) {
                                      toast.error(error.message || 'Failed to redirect to checkout');
                                    }
                                  }}
                                >
                                  Purchase
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="text-xs border-pink-200 text-pink-600 hover:bg-pink-50 dark:border-pink-600 dark:text-pink-300"
                                  onClick={async () => {
                                    const currentPlan = CreditManager.getSubscription().id;
                                    if (currentPlan === 'premium') {
                                      toast.info('You are already on Premium plan!');
                                      return;
                                    }

                                    try {
                                      toast.info('Redirecting to annual checkout...');
                                      // Redirect to checkout page with plan parameter
                                      router.push(`/checkout?plan=premium&billing=annual`);
                                    } catch (error: any) {
                                      toast.error(error.message || 'Failed to redirect to checkout');
                                    }
                                  }}
                                >
                                  Save 20% - Go Annual
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Manage Subscription */}
                          <div className="mt-4 pt-3 border-t dark:border-slate-600">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                              onClick={() => {
                                router.push('/account?tab=subscription');
                                setShowSubscriptionMenu(false);
                              }}
                            >
                              <CreditCard className="h-4 w-4 mr-2" />
                              Manage Subscription
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* User Menu */}
                  <div className="relative" suppressHydrationWarning>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="relative dark:text-white rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 p-2"
                  >
                    <UserIcon className="h-5 w-5" />
                  </Button>
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-lg z-50">
                      <div className="py-2">
                        <div className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white border-b dark:border-slate-700">
                          {currentUser?.name || 'User'}
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {currentUser?.email}
                          </div>
                        </div>
                        <button 
                          className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white"
                          onClick={() => {
                            router.push('/dashboard');
                            setShowUserMenu(false);
                          }}
                        >
                          Dashboard
                        </button>
                        <button 
                          className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white"
                          onClick={() => {
                            router.push('/account');
                            setShowUserMenu(false);
                          }}
                        >
                          Manage Account
                        </button>
                        <button 
                          className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 dark:text-white"
                          onClick={async () => {
                            try {
                              await AuthManager.logout();
                              setIsLoggedIn(false);
                              setCurrentUser(null);
                              setCreditBalance(50);
                              setShowUserMenu(false);
                              toast.success('You have been signed out');
                              // Redirect to home page after logout
                              router.push('/');
                            } catch (error: any) {
                              console.error('Logout error:', error);
                              toast.error('Failed to sign out');
                            }
                          }}
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                </>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden dark:text-white"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <nav className="lg:hidden mt-4 pb-4 border-t pt-4 dark:border-slate-700">
              <div className="flex flex-col space-y-2">
                {navigationItems.map((item) => (
                  <Button
                    key={item.name}
                    variant={isActive(item.path) ? "default" : "ghost"}
                    onClick={() => handleNavClick(item)}
                    className={`justify-start ${
                      isActive(item.path) ? "bg-gradient-to-r from-pink-500 to-purple-600" : "dark:text-white"
                    }`}
                    title={item.requiresAuth && !isLoggedIn ? 'Login required' : ''}
                  >
                    {item.name}
                  </Button>
                ))}
                
                {/* Mobile Subscription Menu */}
                {isLoggedIn && (
                  <div className="mt-4 pt-4 border-t dark:border-slate-700">
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-3 mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Zap className="h-5 w-5 text-purple-600" />
                          <span className="font-medium text-gray-900 dark:text-white">Credits</span>
                        </div>
                        <span className="text-xl font-bold text-purple-600 dark:text-purple-300" suppressHydrationWarning>
                          {hasMounted ? creditBalance : 50}
                        </span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-start border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300"
                      onClick={() => {
                        router.push('/account?tab=subscription');
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      <Crown className="h-4 w-4 mr-2" />
                      Manage Subscription
                    </Button>
                  </div>
                )}
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Removed AuthDialog - using full pages at /auth/login and /auth/register */}
    </>
  );
};

export default Header;
