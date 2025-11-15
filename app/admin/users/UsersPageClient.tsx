'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Shield,
  Trash2,
  Edit,
  Calendar,
  Mail,
  Crown,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CreditCard
} from 'lucide-react';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  credits: number;
  isEmailVerified: boolean;
  subscription: {
    plan: 'free' | 'premium' | 'vip';
    expiresAt?: string | null;
  };
  stats: {
    totalStories: number;
    totalTransactions: number;
  };
  createdAt: string;
}

// Mock data removed - using real API data

export default function UsersPageClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);
  const [subscriptionDialogOpen, setSubscriptionDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<'free' | 'premium' | 'vip'>('free');
  const [subscriptionExpiresAt, setSubscriptionExpiresAt] = useState<string>('');

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadUsers();
    
    // Auto-refresh users every 30 seconds for real-time updates (silent refresh)
    const interval = setInterval(() => {
      loadUsers(false); // Silent refresh - don't show loading spinner
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  // Load users from API
  const loadUsers = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        console.log('=== USERS DATA FROM DATABASE ===');
        console.log('Total users:', data.users?.length || 0);
        console.log('Pagination:', data.pagination);
        console.log('Sample user data:', data.users?.[0]);
        console.log('All users:', data.users);
        
        if (data.users && data.users.length > 0) {
          console.log('✅ Real data loaded from database');
        } else {
          console.warn('⚠️ No users found in database');
        }
        
        if (data.users) {
          // Ensure all users have stats object with default values
          const usersWithStats = data.users.map((user: any) => ({
            ...user,
            stats: {
              totalStories: user.stats?.totalStories ?? 0,
              totalTransactions: user.stats?.totalTransactions ?? 0,
              ...user.stats
            }
          }));
          setUsers(usersWithStats);
        }
      } else {
        console.error('Failed to load users:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      setUsers([]);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
                         (statusFilter === 'active' && user.isEmailVerified) ||
                         (statusFilter === 'inactive' && !user.isEmailVerified) ||
                         (statusFilter === 'admin' && user.role === 'admin');
    return matchesSearch && matchesStatus;
  });

  const handleUserAction = async (userId: string, action: string, data?: any) => {
    setUpdatingUser(userId);
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          action,
          data
        })
      });

      if (response.ok) {
        await loadUsers(); // Reload users from API
        alert(`Successfully ${action} user`);
        } else {
        const errorData = await response.json();
        alert(errorData.error || 'Error updating user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Error updating user');
    } finally {
      setUpdatingUser(null);
    }
  };

  const getRoleColor = (role: string) => {
    return role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800';
  };

  const getSubscriptionColor = (plan: string) => {
    switch (plan) {
      case 'vip': return 'bg-purple-100 text-purple-800';
      case 'premium': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage user accounts and permissions</p>
        </div>
        <Button onClick={() => loadUsers()} disabled={loading} className="w-full sm:w-auto">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
                <SelectItem value="admin">Admins Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({filteredUsers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-gray-400 mr-2" />
              <span className="text-gray-600">Loading users...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Users className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                  <p className="text-gray-600">
                    {searchTerm || statusFilter !== 'all'
                      ? 'Try adjusting your filters'
                      : 'No users available'}
                  </p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div key={user._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-purple-700">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900">{user.name}</h3>
                        {user.role === 'admin' && <Shield className="h-4 w-4 text-red-500" />}
                        {user.subscription.plan !== 'free' && <Crown className="h-4 w-4 text-purple-500" />}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        <Badge className={getRoleColor(user.role)}>
                          {user.role}
                        </Badge>
                        <Badge className={getSubscriptionColor(user.subscription.plan)}>
                          {user.subscription.plan}
                        </Badge>
                        <Badge className={user.isEmailVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {user.isEmailVerified ? 'Verified' : 'Unverified'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Stats */}
                    <div className="text-center">
                      <div className="text-sm font-medium text-gray-900">{user.credits}</div>
                      <div className="text-xs text-gray-500">Credits</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium text-gray-900">{user.stats?.totalStories ?? 0}</div>
                      <div className="text-xs text-gray-500">Stories</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium text-gray-900">{user.stats?.totalTransactions ?? 0}</div>
                      <div className="text-xs text-gray-500">Transactions</div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUserAction(user._id, 'toggleStatus')}
                        disabled={updatingUser === user._id}
                        className={user.isEmailVerified ? 'text-yellow-600 hover:text-yellow-700' : 'text-green-600 hover:text-green-700'}
                      >
                        {user.isEmailVerified ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </Button>

                      <Select onValueChange={(value: string) => {
                        if (value === 'delete') {
                          if (confirm(`Are you sure you want to delete user ${user.name}? This action cannot be undone.`)) {
                            handleUserAction(user._id, 'changeRole', { role: 'delete' });
                          }
                        } else if (value === 'updateCredits') {
                          const credits = prompt(`Enter new credits for ${user.name}:`, user.credits.toString());
                          if (credits !== null && !isNaN(Number(credits))) {
                            handleUserAction(user._id, 'updateCredits', { credits: Number(credits) });
                          }
                        } else if (value === 'updateSubscription') {
                          setSelectedUser(user);
                          setSubscriptionPlan(user.subscription.plan);
                          // Set expiration date if exists, otherwise empty
                          if (user.subscription.expiresAt) {
                            const expiryDate = new Date(user.subscription.expiresAt);
                            setSubscriptionExpiresAt(expiryDate.toISOString().split('T')[0]);
                          } else {
                            setSubscriptionExpiresAt('');
                          }
                          setSubscriptionDialogOpen(true);
                        } else {
                          handleUserAction(user._id, 'changeRole', { role: value });
                        }
                      }}>
                        <SelectTrigger className="w-20 h-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">Make User</SelectItem>
                          <SelectItem value="admin">Make Admin</SelectItem>
                          <SelectItem value="updateCredits">Update Credits</SelectItem>
                          <SelectItem value="updateSubscription">Update Subscription</SelectItem>
                          <SelectItem value="delete" className="text-red-600">Delete User</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subscription Management Dialog */}
      <Dialog open={subscriptionDialogOpen} onOpenChange={setSubscriptionDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-purple-600" />
              Manage Subscription
            </DialogTitle>
            <DialogDescription>
              Update subscription plan for {selectedUser?.name || 'user'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subscription-plan">Subscription Plan</Label>
              <Select value={subscriptionPlan} onValueChange={(value: 'free' | 'premium' | 'vip') => setSubscriptionPlan(value)}>
                <SelectTrigger id="subscription-plan">
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">
                    <div className="flex items-center gap-2">
                      <span>Free</span>
                      <Badge variant="secondary" className="text-xs">Basic</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="premium">
                    <div className="flex items-center gap-2">
                      <Crown className="h-3 w-3 text-blue-500" />
                      <span>Premium</span>
                      <Badge className="bg-blue-100 text-blue-800 text-xs">Pro</Badge>
                    </div>
                  </SelectItem>
                  <SelectItem value="vip">
                    <div className="flex items-center gap-2">
                      <Crown className="h-3 w-3 text-purple-500" />
                      <span>VIP</span>
                      <Badge className="bg-purple-100 text-purple-800 text-xs">Elite</Badge>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expires-at">Expiration Date (Optional)</Label>
              <Input
                id="expires-at"
                type="date"
                value={subscriptionExpiresAt}
                onChange={(e) => setSubscriptionExpiresAt(e.target.value)}
                placeholder="Leave empty for lifetime subscription"
              />
              <p className="text-xs text-gray-500">
                Leave empty for lifetime subscription or set a specific expiration date
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Current Plan:</span>
                <Badge className={getSubscriptionColor(selectedUser?.subscription.plan || 'free')}>
                  {selectedUser?.subscription.plan || 'free'}
                </Badge>
              </div>
              {selectedUser?.subscription.expiresAt && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Current Expiry:</span>
                  <span className="text-gray-900">
                    {new Date(selectedUser.subscription.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSubscriptionDialogOpen(false);
                setSelectedUser(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (selectedUser) {
                  setUpdatingUser(selectedUser._id);
                  try {
                    const response = await fetch('/api/admin/users', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        userId: selectedUser._id,
                        action: 'updateSubscription',
                        data: {
                          plan: subscriptionPlan,
                          expiresAt: subscriptionExpiresAt || null
                        }
                      })
                    });

                    if (response.ok) {
                      await loadUsers();
                      setSubscriptionDialogOpen(false);
                      setSelectedUser(null);
                    } else {
                      const errorData = await response.json();
                      alert(errorData.error || 'Failed to update subscription');
                    }
                  } catch (error) {
                    console.error('Error updating subscription:', error);
                    alert('Error updating subscription');
                  } finally {
                    setUpdatingUser(null);
                  }
                }
              }}
              disabled={updatingUser === selectedUser?._id}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {updatingUser === selectedUser?._id ? 'Updating...' : 'Update Subscription'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
