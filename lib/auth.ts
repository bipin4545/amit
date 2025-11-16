// Authentication System using Supabase Auth
import { supabase } from '@/lib/supabase/client';

interface User {
  id: string;
  email: string;
  name?: string;
  createdAt?: Date;
  emailVerified?: boolean;
  role?: string;
}

class AuthManager {
  // Registration
  static async register(email: string, password: string, name?: string): Promise<User> {
    try {
      const redirectUrl = typeof window !== 'undefined' 
        ? `${window.location.origin}/auth/callback`
        : `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split('@')[0], // Use email prefix as name if not provided
          },
          emailRedirectTo: redirectUrl,
        }
      });

      if (error) {
        // Better error messages
        if (error.message.includes('fetch')) {
          throw new Error('Unable to connect to authentication server. Please check your internet connection.');
        }
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('Registration failed - no user data returned');
      }

      // Return user object
      return {
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.name || name,
        createdAt: new Date(data.user.created_at),
        emailVerified: data.user.email_confirmed_at ? true : false,
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Login
  static async login(email: string, password: string): Promise<User> {
    try {
      // Check if email verification is required from settings
      let requireEmailVerification = false;
      try {
        const settingsResponse = await fetch('/api/admin/settings/public');
        if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          requireEmailVerification = settingsData.requireEmailVerification || false;
        }
      } catch (error) {
        // If settings check fails, default to requiring email verification for security
        requireEmailVerification = true;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('Login failed - no user data returned');
      }

      // Check if email is verified (only if required by settings)
      if (requireEmailVerification && !data.user.email_confirmed_at) {
        throw new Error('Please verify your email address before signing in. Check your email for the verification link.');
      }

      return {
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.name,
        createdAt: new Date(data.user.created_at),
        emailVerified: !!data.user.email_confirmed_at,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }

  // Logout
  static async logout(): Promise<void> {
    try {
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw new Error(error.message);
      }
      
      // Clear cookies (if in browser environment)
      if (typeof document !== 'undefined') {
        // Clear access token cookie
        document.cookie = 'sb-access-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        // Clear refresh token cookie
        document.cookie = 'sb-refresh-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        // Clear any other auth cookies
        document.cookie = 'sb-auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      }
      
      // Clear localStorage (if in browser environment)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sb-auth-token');
        localStorage.removeItem('supabase.auth.token');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  }

  // Get current user (silently handles missing session for public pages)
  static async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      // Silently ignore "Auth session missing" errors (normal for public pages)
      if (error) {
        const errorMessage = error.message || error.toString() || '';
        if (errorMessage.includes('session missing') || 
            errorMessage.includes('Auth session missing') ||
            errorMessage.includes('AuthSessionMissingError')) {
          // This is normal for public pages, don't log as error
          return null;
        }
        // Only log actual errors (not session missing)
        console.error('Error getting current user:', error);
        return null;
      }

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        email: user.email!,
        name: user.user_metadata?.name,
        createdAt: new Date(user.created_at),
        emailVerified: !!user.email_confirmed_at,
      };
    } catch (error: any) {
      // Silently handle "Auth session missing" errors
      const errorMessage = error?.message || error?.toString() || '';
      if (errorMessage.includes('session missing') || 
          errorMessage.includes('Auth session missing') ||
          errorMessage.includes('AuthSessionMissingError')) {
        // Normal for public pages, return null silently
        return null;
      }
      // Log other errors
      console.error('Error in getCurrentUser:', error);
      return null;
    }
  }

  // Check if authenticated (async check with Supabase session)
  static async isAuthenticated(): Promise<boolean> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      // Silently ignore "Auth session missing" errors (normal for public pages)
      if (error) {
        const errorMessage = error.message || error.toString() || '';
        if (errorMessage.includes('session missing') || 
            errorMessage.includes('Auth session missing') ||
            errorMessage.includes('AuthSessionMissingError')) {
          return false;
        }
        console.error('Error checking authentication:', error);
        return false;
      }
      
      return !!session;
    } catch (error: any) {
      const errorMessage = error?.message || error?.toString() || '';
      if (errorMessage.includes('session missing') || 
          errorMessage.includes('Auth session missing') ||
          errorMessage.includes('AuthSessionMissingError')) {
        return false;
      }
      console.error('Error in isAuthenticated:', error);
      return false;
    }
  }

  // Email verification
  static async verifyEmail(token: string): Promise<User> {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'email',
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('Email verification failed');
      }

      return {
        id: data.user.id,
        email: data.user.email!,
        name: data.user.user_metadata?.name,
        createdAt: new Date(data.user.created_at),
        emailVerified: true,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Email verification failed');
    }
  }

  // Resend verification email
  static async resendVerificationEmail(email: string): Promise<void> {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to resend verification email');
    }
  }

  // Password reset
  static async requestPasswordReset(email: string): Promise<void> {
    try {
      // Redirect to callback route which will handle code exchange and redirect to reset-password
      const redirectUrl = typeof window !== 'undefined' 
        ? `${window.location.origin}/auth/callback`
        : `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`;

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send password reset email');
    }
  }

  // Update password
  static async updatePassword(newPassword: string): Promise<void> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update password');
    }
  }
}

export { AuthManager };
export type { User };
