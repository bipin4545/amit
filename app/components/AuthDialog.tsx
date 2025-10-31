'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader, Mail } from 'lucide-react';
import { toast } from 'sonner';
import ForgotPasswordDialog from './ForgotPasswordDialog';
import { AuthManager, type User } from '@/lib/auth';
import { CreditManager } from '@/lib/credit-system';

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  mode?: 'signin' | 'signup';
  onSuccess?: () => void;
}

const AuthDialog = ({ open, onClose, mode = 'signin', onSuccess }: AuthDialogProps) => {
  const [isSignUp, setIsSignUp] = useState(mode === 'signup');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsSignUp(mode === 'signup');
  }, [mode]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!validateEmail(email)) {
        toast.error('Please enter a valid email address');
        return;
      }

      if (isSignUp && !fullName.trim()) {
        toast.error('Please enter your full name');
        return;
      }

      if (isSignUp && password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }

      if (password.length < 6) {
        toast.error('Password must be at least 6 characters long');
        return;
      }

      let user: User;

      if (isSignUp) {
        // Register new user
        user = await AuthManager.register(email, password, fullName);

        // Show verification message instead of success toast
        setShowVerificationMessage(true);
        setIsSignUp(false); // Switch to sign-in mode for verification

        // Don't close dialog - keep it open for verification message
        setIsSubmitting(false);
        return;
      } else {
        // Login existing user
        user = await AuthManager.login(email, password);
        toast.success(`Welcome back, ${user.name}!`);

        // Initialize credits if not already done
        CreditManager.initializeUserCredits();
      }

      resetForm();
      onClose();
      onSuccess?.();

    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setIsSignUp(false);
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setShowForgotPassword(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <>
      <Dialog open={open && !showForgotPassword} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold dark:text-white">
              {showVerificationMessage ? 'Check Your Email' : isSignUp ? 'Create Your Account' : 'Welcome Back'}
            </DialogTitle>
            <p className="text-center text-muted-foreground dark:text-slate-400">
              {showVerificationMessage
                ? 'We sent you a verification email. Please check your inbox and click the link to activate your account.'
                : isSignUp
                  ? 'Join thousands of story lovers'
                  : 'Sign in to continue your journey'
              }
            </p>
          </DialogHeader>
          
          {showVerificationMessage ? (
            // Verification message
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-center">
                <Mail className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  Verification Email Sent!
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-300 mb-4">
                  We've sent a verification link to your email address. Please check your inbox and click the link to activate your account.
                </p>
                <div className="bg-white dark:bg-slate-700 rounded p-3 text-sm font-mono text-blue-600 dark:text-blue-300 break-all">
                  {email}
                </div>
              </div>

              <div className="text-center space-y-3">
                <Button
                  onClick={() => {
                    setShowVerificationMessage(false);
                    setIsSignUp(false);
                  }}
                  className="w-full"
                >
                  I Have Verified My Email
                </Button>

                <Button
                  variant="outline"
                  onClick={() => {
                    setShowVerificationMessage(false);
                    setIsSignUp(true);
                  }}
                  className="w-full"
                >
                  Use Different Email
                </Button>
              </div>
            </div>
          ) : (
            // Regular form
            <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="fullName" className="dark:text-white">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                  required
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="dark:text-white">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="dark:text-white">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                required
              />
            </div>
            
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="dark:text-white">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                  required
                />
              </div>
            )}

            {!isSignUp && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm text-purple-600 hover:text-purple-800 dark:text-purple-400"
                >
                  Forgot password?
                </button>
              </div>
            )}
            
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  {isSignUp ? 'Creating Account...' : 'Signing In...'}
                </>
              ) : (
                isSignUp ? 'Create Account' : 'Sign In'
              )}
            </Button>
          </form>
          )}
          
          <div className="text-center pt-4 border-t dark:border-slate-700">
            <p className="text-muted-foreground dark:text-slate-400">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-purple-600 hover:text-purple-800 font-medium dark:text-purple-400"
              >
                {isSignUp ? 'Sign In' : 'Create Account'}
              </button>
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <ForgotPasswordDialog
        open={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onBackToLogin={handleBackToLogin}
      />
    </>
  );
};

export default AuthDialog;
