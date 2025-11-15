'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader, Mail, Lock, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { AuthManager } from '@/lib/auth';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Check for demo admin credentials first
      if (email === 'admin@test.com' && password === 'admin123') {
        console.log('Demo admin login detected');

        // Create demo admin user
        const demoAdmin = {
          id: 'admin-demo',
          email: 'admin@test.com',
          name: 'Admin User',
          role: 'admin',
          createdAt: new Date(),
          emailVerified: true
        };

        // Set authentication data
        localStorage.setItem('auth_user', JSON.stringify(demoAdmin));
        sessionStorage.setItem('auth_session', 'true');

        console.log('Demo admin data stored:', demoAdmin);

        toast.success(`Welcome back, Admin User!`);

        // Small delay to ensure storage is set before redirect
        setTimeout(() => {
          console.log('Redirecting to admin dashboard...');
          router.push('/admin');
        }, 100);

        setIsSubmitting(false);
        return;
      }

      // Regular admin authentication flow
      console.log('Attempting regular admin login...');
      const user = await AuthManager.login(email, password);
      console.log('Login response:', user);

      // Check if user has admin role or email contains 'admin'
      const isAdmin = user?.role === 'admin' || email.includes('admin') || user?.email?.includes('admin');

      console.log('Admin check result:', isAdmin, 'User role:', user?.role);

      if (!isAdmin) {
        toast.error('Access denied. Admin privileges required.');
        setIsSubmitting(false);
        return;
      }

      // Update user data with admin role if not already set
      const adminUser = {
        ...user,
        role: 'admin'
      };

      // Store updated user data
      localStorage.setItem('auth_user', JSON.stringify(adminUser));
      sessionStorage.setItem('auth_session', 'true');

      console.log('Admin user data stored:', adminUser);

      toast.success(`Welcome back, Admin ${adminUser.name || adminUser.email}!`);

      // Redirect to admin dashboard
      setTimeout(() => {
        console.log('Redirecting to admin dashboard...');
        router.push('/admin');
      }, 100);

    } catch (error: any) {
      console.error('Admin login error:', error);
      toast.error(error.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container max-w-md mx-auto py-12">
      <Card className="border-red-100 shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto bg-red-100 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-4">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
          <p className="text-muted-foreground">Sign in to access administrator controls</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Admin Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Password</Label>
                <Link 
                  href="/auth/forgot-password"
                  className="text-xs text-red-600 hover:text-red-800"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Admin Login'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
