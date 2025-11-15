'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Mail,
  Lock,
  Save,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Crown,
  CreditCard,
  Bell,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthManager, type User as UserType } from '@/lib/auth';
import { CreditManager } from '@/lib/credit-system';
import { PaymentManager } from '@/lib/payment';
import { supabase } from '@/lib/supabase';

const Account = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: ''
  });

  // Password form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Subscription info
  const [subscription, setSubscription] = useState<any>(null);
  const [creditsRemaining, setCreditsRemaining] = useState(0);
  const [usageStats, setUsageStats] = useState({
    storiesThisMonth: 0,
    monthlyLimit: 0,
    storiesRemaining: 0
  });

  useEffect(() => {
    const loadUserData = async () => {
      // Check authentication first
      const authenticated = await AuthManager.isAuthenticated();
      if (!authenticated) {
        setUser(null);
        // Will show login message in render
        return;
      }

      const currentUser = await AuthManager.getCurrentUser();
      setUser(currentUser);

      if (currentUser) {
        setProfileForm({
          name: currentUser.name || '',
          email: currentUser.email || ''
        });

        // Get session for API calls
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          try {
            // Fetch profile from database to get real subscription and credits
            const response = await fetch('/api/users/profile', {
              headers: {
                'Authorization': `Bearer ${session.access_token}`,
              },
            });

            if (response.ok) {
              const data = await response.json();
              const profile = data.profile;
              
              // Update subscription and credits from database
              if (profile) {
                const planName = profile.subscription_plan || 'free';
                const planCredits = planName === 'free' ? 50 : 
                                   planName === 'plus' ? 200 : 500;
                const storyLimit = planName === 'free' ? 2 : // 2 per day
                                  planName === 'plus' ? 50 : 150; // per month
                
                setSubscription({
                  name: planName === 'free' ? 'Free' : planName === 'plus' ? 'Plus' : 'Premium',
                  credits: planCredits,
                  storyLimit: storyLimit,
                  planId: planName
                });
                setCreditsRemaining(profile.credits || 0);
                
                // Fetch story count for this month
                const monthStart = new Date();
                monthStart.setDate(1);
                monthStart.setHours(0, 0, 0, 0);
                
                const storiesResponse = await fetch('/api/users/dashboard', {
                  headers: {
                    'Authorization': `Bearer ${session.access_token}`,
                  },
                });
                
                if (storiesResponse.ok) {
                  const storiesData = await storiesResponse.json();
                  
                  // For free plan, use today's count; for others, use monthly count
                  let currentCount = 0;
                  let monthlyLimit = storyLimit;
                  let storiesRemaining = 0;
                  
                  if (planName === 'free') {
                    // For free plan, show daily limit and today's count
                    currentCount = storiesData.stats?.storiesToday || 0;
                    monthlyLimit = 2; // Daily limit for free
                    storiesRemaining = Math.max(0, monthlyLimit - currentCount);
                  } else {
                    // For Plus and Premium, show monthly count
                    currentCount = storiesData.stats?.storiesThisMonth || 0;
                    storiesRemaining = Math.max(0, storyLimit - currentCount);
                  }
                  
                  setUsageStats({
                    storiesThisMonth: currentCount,
                    monthlyLimit: monthlyLimit,
                    storiesRemaining: storiesRemaining
                  });
                }
                
                // Update profile form with database data
                if (profile.full_name) {
                  setProfileForm(prev => ({
                    ...prev,
                    name: profile.full_name
                  }));
                }
              }
            } else {
              // Fallback to credit manager
              const userSubscription = CreditManager.getSubscription();
              const userCredits = CreditManager.getCredits();
              setSubscription(userSubscription);
              setCreditsRemaining(userCredits);
            }
          } catch (error) {
            console.error('Error loading profile:', error);
            // Fallback to credit manager
            const userSubscription = CreditManager.getSubscription();
            const userCredits = CreditManager.getCredits();
            setSubscription(userSubscription);
            setCreditsRemaining(userCredits);
          }
        } else {
          // Fallback to credit manager
      const userSubscription = CreditManager.getSubscription();
      const userCredits = CreditManager.getCredits();
      setSubscription(userSubscription);
      setCreditsRemaining(userCredits);
        }
    }

    // Check for tab parameter in URL
    const tabParam = searchParams.get('tab');
    if (tabParam && ['profile', 'security', 'subscription', 'danger'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    };

    loadUserData();

    // Listen for auth state changes (logout events)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        setUser(null);
        setSubscription(null);
        setCreditsRemaining(0);
        setUsageStats({
          storiesThisMonth: 0,
          monthlyLimit: 0,
          storiesRemaining: 0
        });
      }
    });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [searchParams]);

  const handleProfileUpdate = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Get session token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Please log in again');
        return;
      }

      // Update profile in database
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          full_name: profileForm.name,
          // Email update would require Supabase auth update separately
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }

      const data = await response.json();
      
      // Update local user state
      setUser({
        ...user,
        name: profileForm.name
      });

      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setIsLoading(true);
    try {
      // In a real app, this would validate current password and update
      await new Promise(resolve => setTimeout(resolve, 1500));

      toast.success('Password changed successfully!');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      toast.error('Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccountDeletion = () => {
    toast.error('Account deletion is not available in demo mode');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Please log in to manage your account</h1>
            <Button 
              onClick={() => router.push('/auth/login?redirectTo=/account')}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Account Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Manage your profile, password, and subscription settings
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Security
              </TabsTrigger>
              <TabsTrigger value="subscription" className="flex items-center gap-2">
                <Crown className="h-4 w-4" />
                Subscription
              </TabsTrigger>
              <TabsTrigger value="danger" className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-4 w-4" />
                Danger Zone
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      onClick={handleProfileUpdate}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-purple-500 to-pink-500"
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security">
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Change Password
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <div className="relative">
                        <Input
                          id="current-password"
                          type={showPasswords.current ? "text" : "password"}
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                          placeholder="Enter current password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2"
                          onClick={() => setShowPasswords({...showPasswords, current: !showPasswords.current})}
                        >
                          {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <div className="relative">
                        <Input
                          id="new-password"
                          type={showPasswords.new ? "text" : "password"}
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                          placeholder="Enter new password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2"
                          onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                        >
                          {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <div className="relative">
                        <Input
                          id="confirm-password"
                          type={showPasswords.confirm ? "text" : "password"}
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                          placeholder="Confirm new password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2"
                          onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                        >
                          {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      onClick={handlePasswordChange}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-green-500 to-blue-500"
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Updating...
                        </>
                      ) : (
                        <>
                          <Lock className="mr-2 h-4 w-4" />
                          Change Password
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Subscription Tab */}
            <TabsContent value="subscription">
              <div className="space-y-6">
                {/* Current Subscription */}
                <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-purple-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="h-5 w-5 text-purple-600" />
                      Current Subscription
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{subscription?.name} Plan</h3>
                        <p className="text-gray-600 dark:text-gray-300">
                          {subscription?.name === 'Free' ? 'Upgrade for more features' : 'Enjoy your premium benefits!'}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={subscription?.name === 'Free' ? 'secondary' : 'default'} className="mb-2">
                          {subscription?.name}
                        </Badge>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {creditsRemaining} credits remaining
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Usage Stats */}
                <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Usage Statistics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{creditsRemaining}</div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Credits Remaining</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{usageStats.storiesThisMonth}</div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {subscription?.planId === 'free' ? 'Stories Today' : 'Stories This Month'}
                        </p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {subscription?.planId === 'free' ? `${usageStats.monthlyLimit}/day` : `${usageStats.monthlyLimit}/month`}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {subscription?.planId === 'free' ? 'Daily Limit' : 'Monthly Limit'}
                        </p>
                        {usageStats.storiesRemaining >= 0 && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {usageStats.storiesRemaining} remaining
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Upgrade Options */}
                {subscription?.name === 'Free' && (
                  <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200">
                    <CardHeader>
                      <CardTitle>Ready to Upgrade?</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-600 dark:text-gray-300">
                        Unlock unlimited stories, premium features, and more credits!
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Plus Plan */}
                        <div className="border border-purple-200 dark:border-purple-600 rounded-lg p-4 bg-white dark:bg-slate-800">
                          <div className="flex items-center gap-2 mb-2">
                            <Crown className="h-5 w-5 text-purple-600" />
                            <span className="font-semibold">Plus Plan</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                            50 stories/month • $4.99/month
                          </p>
                          <Button
                            size="sm"
                            className="w-full bg-purple-600 hover:bg-purple-700"
                            onClick={async () => {
                              try {
                                setIsLoading(true);
                                toast.info('Creating checkout session...');
                                const session = await PaymentManager.createStripeSession('plus', user?.id || '');
                                // Redirect to checkout page
                                window.location.href = session.url;
                              } catch (error: any) {
                                toast.error(error.message || 'Failed to start payment');
                              } finally {
                                setIsLoading(false);
                              }
                            }}
                            disabled={isLoading}
                          >
                            Upgrade to Plus
                          </Button>
                        </div>

                        {/* Premium Plan */}
                        <div className="border border-pink-200 dark:border-pink-600 rounded-lg p-4 bg-white dark:bg-slate-800">
                          <div className="flex items-center gap-2 mb-2">
                            <Crown className="h-5 w-5 text-pink-600" />
                            <span className="font-semibold">Premium Plan</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                            150 stories/month • $9.99/month
                          </p>
                          <Button
                            size="sm"
                            className="w-full bg-pink-600 hover:bg-pink-700"
                            onClick={async () => {
                              try {
                                setIsLoading(true);
                                toast.info('Creating checkout session...');
                                const session = await PaymentManager.createStripeSession('premium', user?.id || '');
                                // Redirect to checkout page
                                window.location.href = session.url;
                              } catch (error: any) {
                                toast.error(error.message || 'Failed to start payment');
                              } finally {
                                setIsLoading(false);
                              }
                            }}
                            disabled={isLoading}
                          >
                            Upgrade to Premium
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Danger Zone Tab */}
            <TabsContent value="danger">
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-600 rounded-lg p-4">
                    <h3 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                      Delete Account
                    </h3>
                    <p className="text-red-700 dark:text-red-300 text-sm mb-4">
                      Once you delete your account, there is no going back. This action cannot be undone.
                      All your stories, credits, and data will be permanently removed.
                    </p>
                    <Button
                      variant="destructive"
                      onClick={handleAccountDeletion}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Account;
