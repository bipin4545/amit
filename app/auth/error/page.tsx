'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

function ErrorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const error = searchParams.get('error');
  const message = searchParams.get('message');
  const [isDevelopment, setIsDevelopment] = useState(false);
  
  // Check development mode only on client side to avoid hydration mismatch
  useEffect(() => {
    setIsDevelopment(typeof window !== 'undefined' && window.location.hostname === 'localhost');
  }, []);
  
  // Check if link was already used - user might already be verified and can login
  const isAlreadyUsed = error === 'access_denied' || 
    (message && (
      message.toLowerCase().includes('already been used') ||
      message.toLowerCase().includes('already used') ||
      message.toLowerCase().includes('link has already been used')
    ));
  
  // If link was already used, check if user can login
  useEffect(() => {
    if (isAlreadyUsed) {
      // Check if user is already logged in
      const checkSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          // User is already logged in, redirect to dashboard
          router.push('/dashboard');
        }
      };
      checkSession();
    }
  }, [isAlreadyUsed, router]);

  // Determine error type and message
  let errorTitle = 'Verification Failed';
  let errorMessage = message || 'An error occurred during email verification.';
  let suggestion = 'Please try signing up again.';
  let showResendButton = false;
  let troubleshooting = '';

  // Only mark as expired if explicitly stated in error type or message
  if (error === 'otp_expired' || 
      (message && (
        message.toLowerCase().includes('link has expired') ||
        message.toLowerCase().includes('token has expired') ||
        message.toLowerCase() === 'expired token'
      ))) {
    errorTitle = 'Link Expired';
    errorMessage = message || 'This verification link has expired.';
    suggestion = 'Verification links expire after 24 hours for security reasons.';
    showResendButton = true;
    troubleshooting = 'Make sure you clicked the link from your most recent verification email.';
  } else if (error === 'access_denied' || 
             (message && (
               message.toLowerCase().includes('already been used') ||
               message.toLowerCase().includes('already used') ||
               message.toLowerCase().includes('link has already been used')
             ))) {
    errorTitle = 'Link Already Used';
    errorMessage = message || 'The verification link has already been used.';
    suggestion = 'Your email is already verified! You can log in now.';
    showResendButton = false;
    troubleshooting = 'This verification link was already used. If your email is verified, you can log in directly. If you\'re having trouble logging in, try resetting your password.';
  } else if (error === 'invalid_token' || 
             (message && (
               message.toLowerCase().includes('invalid verification') ||
               message.toLowerCase().includes('invalid token') ||
               message.toLowerCase().includes('invalid or expired')
             ))) {
    errorTitle = 'Invalid or Expired Link';
    errorMessage = message || 'The verification link is invalid or expired.';
    suggestion = 'Verification links expire after 24 hours for security reasons. Please request a new verification email.';
    showResendButton = true;
    troubleshooting = 'This link may have expired or been used already. Please request a new verification email from the resend page. Make sure you\'re using the most recent email you received.';
  } else if (message && message.toLowerCase().includes('authentication configuration')) {
    // Configuration error - likely PKCE issue
    errorTitle = 'Configuration Error';
    errorMessage = message || 'Email verification failed due to authentication configuration.';
    suggestion = 'This may be a Supabase project configuration issue. Please check your Supabase Dashboard settings.';
    showResendButton = true;
    troubleshooting = 'Go to Supabase Dashboard > Authentication > URL Configuration and ensure PKCE is not forced for email verification. You can also try requesting a new verification email.';
  } else {
    // Generic error - show actual message
    errorTitle = 'Verification Error';
    errorMessage = message || 'An error occurred during email verification.';
    suggestion = 'Please try requesting a new verification email.';
    showResendButton = true;
    troubleshooting = 'If the problem persists, please contact support.';
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        {/* Error Icon */}
        <div className="mb-6">
          <div className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
            <svg 
              className="w-10 h-10 text-red-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {errorTitle}
        </h1>
        
        <p className="text-gray-600 mb-4">
          {errorMessage}
        </p>
        
        <p className="text-sm text-gray-500 mb-4">
          {suggestion}
        </p>
        
        {troubleshooting && (
          <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>💡 Tip:</strong> {troubleshooting}
            </p>
          </div>
        )}

        {/* Show debug info in development */}
        {isDevelopment && (
          <div className="mb-6 p-3 bg-gray-50 border border-gray-200 rounded-lg text-left">
            <p className="text-xs text-gray-600 mb-1">
              <strong>Debug Info (Development Only):</strong>
            </p>
            <p className="text-xs text-gray-500 font-mono">
              Error Type: {error || 'none'}<br/>
              Message: {message || 'none'}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          {isAlreadyUsed ? (
            <>
              <Link 
                href="/auth/login"
                className="block w-full bg-indigo-600 text-white py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Go to Login
              </Link>
              <Link 
                href="/auth/forgot-password"
                className="block w-full bg-white text-indigo-600 py-3 px-6 rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 transition-colors font-medium"
              >
                Forgot Password?
              </Link>
            </>
          ) : showResendButton ? (
            <Link 
              href="/auth/resend-verification"
              className="block w-full bg-indigo-600 text-white py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Request New Verification Email
            </Link>
          ) : (
            <Link 
              href="/auth/register"
              className="block w-full bg-indigo-600 text-white py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Sign Up Again
            </Link>
          )}
          
          {!isAlreadyUsed && (
            <Link 
              href="/auth/login"
              className="block w-full bg-white text-indigo-600 py-3 px-6 rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 transition-colors font-medium"
            >
              Back to Login
            </Link>
          )}
          
          <Link 
            href="/"
            className="block w-full text-gray-600 py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Go to Home
          </Link>
        </div>

        {/* Help Section */}
        <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
          <div>
            <p className="text-sm text-gray-600 mb-2">
              Need help?
            </p>
            <Link 
              href="/contact" 
              className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
            >
              Contact Support
            </Link>
          </div>
          
          {isDevelopment && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
              <p className="text-xs text-yellow-800 font-semibold mb-1">
                ⚠️ Development Mode - Configuration Check:
              </p>
              <ul className="text-xs text-yellow-700 space-y-1 list-disc list-inside">
                <li>Verify redirect URL in Supabase: <code className="bg-yellow-100 px-1 rounded">http://localhost:3000/auth/callback</code></li>
                <li>Check Site URL matches: <code className="bg-yellow-100 px-1 rounded">http://localhost:3000</code></li>
                <li>Ensure environment variables are set correctly</li>
                <li>Check server console for detailed error logs</li>
                {message && message.toLowerCase().includes('authentication configuration') && (
                  <>
                    <li className="font-semibold mt-2">PKCE Configuration Fix:</li>
                    <li className="ml-4">Go to Supabase Dashboard → Authentication → URL Configuration</li>
                    <li className="ml-4">Disable "Force PKCE" or allow implicit flow for email verification</li>
                    <li className="ml-4">Email verification codes don't use PKCE by default</li>
                  </>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    }>
      <ErrorContent />
    </Suspense>
  );
}

