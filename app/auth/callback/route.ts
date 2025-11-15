import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const error = requestUrl.searchParams.get('error');
  const error_description = requestUrl.searchParams.get('error_description');
  const error_code = requestUrl.searchParams.get('error_code');

  console.log('Auth callback received:', {
    hasCode: !!code,
    hasError: !!error,
    error,
    error_description,
    error_code,
    url: request.url
  });

  // Handle errors from URL parameters (before code exchange)
  if (error) {
    console.error('Auth callback error from URL:', {
      error,
      error_description,
      error_code,
      fullUrl: request.url
    });
    
    // Check for specific error types - be more precise
    let errorMessage = error_description || 'Authentication failed';
    let errorType = error;
    
    // Only mark as expired if explicitly stated
    if (error === 'expired_token' || 
        error_code === 'expired_token' ||
        (error_description && (
          error_description.toLowerCase() === 'expired token' ||
          error_description.toLowerCase().includes('token has expired') ||
          error_description.toLowerCase().includes('link has expired')
        ))) {
      errorType = 'otp_expired';
      errorMessage = 'This verification link has expired. Please request a new verification email.';
    } 
    // Check for invalid token
    else if (error === 'invalid_token' || error_code === 'invalid_token') {
      errorType = 'invalid_token';
      errorMessage = 'The verification link is invalid. Please request a new verification email.';
    }
    // Check for access denied
    else if (error === 'access_denied' || error_code === 'access_denied') {
      errorType = 'access_denied';
      errorMessage = 'The verification link has already been used. Please try logging in.';
    }
    // For other errors, use the actual error description
    else {
      errorType = 'general';
      errorMessage = error_description || 'Authentication failed. Please try again.';
    }
    
    console.log('Redirecting to error page from URL error:', { errorType, errorMessage });
    
    // Redirect to error page with message
    return NextResponse.redirect(
      `${requestUrl.origin}/auth/error?error=${errorType}&message=${encodeURIComponent(errorMessage)}`
    );
  }

  // Exchange code for session
  if (code) {
    try {
      // Check if this is a password reset flow
      // Supabase sends type=recovery for password reset links
      const type = requestUrl.searchParams.get('type');
      const isPasswordReset = type === 'recovery';

      console.log('Exchanging code for session...', {
        codeLength: code.length,
        codePrefix: code.substring(0, 10) + '...',
        type,
        isPasswordReset,
        fullUrl: request.url
      });

      // Create Supabase client with cookie support for secure OAuth with PKCE
      // Uses Authorization Code + PKCE flow automatically
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        console.error('Missing Supabase environment variables');
        return NextResponse.redirect(
          `${requestUrl.origin}/auth/error?message=${encodeURIComponent('Server configuration error. Please contact support.')}`
        );
      }

      // Create Supabase client for server-side code exchange
      // Important: Don't set flowType - let Supabase auto-detect
      // Email verification codes: work without PKCE (implicit flow)
      // OAuth codes: PKCE is automatically handled by exchangeCodeForSession
      // Password reset codes: work without PKCE (implicit flow)
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false, // We'll handle session manually via cookies
          autoRefreshToken: false, // We'll handle refresh manually
          detectSessionInUrl: false, // Don't detect session in URL
        },
      });
      
      // Exchange code for session
      // Email verification codes: work without PKCE (implicit flow)
      // OAuth codes: PKCE is automatically handled if code requires it
      // Password reset codes: work without PKCE (implicit flow)
      console.log('Calling exchangeCodeForSession...', {
        codeLength: code.length,
        codePrefix: code.substring(0, 20),
        type: type || 'signup',
        isPasswordReset,
        supabaseUrl: supabaseUrl ? 'Set' : 'Missing',
        supabaseKey: supabaseAnonKey ? 'Set' : 'Missing',
        redirectTo: requestUrl.origin + '/auth/callback'
      });
      
      // Exchange code for session
      // This works for:
      // - Email verification (type=signup) - implicit flow, no PKCE
      // - Password reset (type=recovery) - implicit flow, no PKCE  
      // - OAuth (type=oauth) - PKCE automatically handled
      const { data: { session }, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
      
      console.log('Exchange result:', {
        hasSession: !!session,
        hasError: !!exchangeError,
        errorMessage: exchangeError?.message,
        errorCode: exchangeError?.code,
        errorStatus: exchangeError?.status,
        errorName: exchangeError?.name,
        sessionUser: session?.user?.email || 'No session',
        fullError: exchangeError ? JSON.stringify(exchangeError, Object.getOwnPropertyNames(exchangeError)) : null
      });
      
      if (exchangeError) {
        console.error('Code exchange error - DETAILED:', {
          message: exchangeError.message,
          status: exchangeError.status,
          code: exchangeError.code,
          name: exchangeError.name,
          stack: exchangeError.stack,
          cause: exchangeError.cause,
          fullError: JSON.stringify(exchangeError, Object.getOwnPropertyNames(exchangeError))
        });
        
        // Check for specific error types
        let errorMessage = 'Failed to verify. Please try again.';
        let errorType = 'general';
        const errorMsgLower = exchangeError.message?.toLowerCase() || '';
        const errorCode = exchangeError.code || '';
        
        // Expired token
        if (errorCode === 'expired_token' || 
            errorMsgLower.includes('expired') ||
            errorMsgLower.includes('expired_token') ||
            errorMsgLower.includes('token expired') ||
            errorMsgLower.includes('code expired')) {
          errorType = 'otp_expired';
          errorMessage = isPasswordReset
            ? 'This password reset link has expired. Please request a new password reset email.'
            : 'This verification link has expired. Please request a new verification email.';
        } 
        // Already used
        else if (errorMsgLower.includes('already been used') ||
                 errorMsgLower.includes('already used') ||
                 errorMsgLower.includes('link has already been used')) {
          errorType = 'access_denied';
          errorMessage = isPasswordReset
            ? 'This password reset link has already been used. Please request a new one.'
            : 'This verification link has already been used. Please try logging in.';
        } 
        // Invalid token/code
        else if (errorCode === 'invalid_token' ||
                 errorCode === 'invalid_grant' ||
                 errorMsgLower.includes('invalid') ||
                 errorMsgLower.includes('invalid_token') ||
                 errorMsgLower.includes('invalid_grant') ||
                 errorMsgLower.includes('invalid code') ||
                 errorMsgLower.includes('code is invalid')) {
          errorType = 'invalid_token';
          errorMessage = isPasswordReset
            ? 'This password reset link is invalid or expired. Please request a new one.'
            : 'This verification link is invalid or expired. Please request a new verification email.';
        } 
        // Generic error - show actual message
        else {
          errorMessage = exchangeError.message || (isPasswordReset
            ? 'Failed to reset password. Please try again.'
            : 'Failed to verify email. Please try again.');
        }
        
        console.log('Redirecting to error page with:', { errorType, errorMessage });
        
        return NextResponse.redirect(
          `${requestUrl.origin}/auth/error?error=${errorType}&message=${encodeURIComponent(errorMessage)}`
        );
      }

      if (!session) {
        console.error('No session returned after code exchange');
        return NextResponse.redirect(
          `${requestUrl.origin}/auth/error?message=${encodeURIComponent('Failed to create session. Please try again.')}`
        );
      }

      // Determine redirect destination
      let redirectPath = '/auth/verified';
      if (isPasswordReset) {
        redirectPath = '/auth/reset-password';
      } else if (session.user.app_metadata?.provider === 'google') {
        redirectPath = '/admin';
      } else if (session.user.email_confirmed_at) {
        // Email already verified, redirect to dashboard
        redirectPath = '/dashboard';
      }

      // Create redirect response
      const response = NextResponse.redirect(`${requestUrl.origin}${redirectPath}`);

      // Set session cookies for client-side access
      // These cookies allow the client-side Supabase client to access the session
      response.cookies.set('sb-access-token', session.access_token, {
        httpOnly: false, // Client needs access for Supabase client
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: Math.floor((session.expires_at || Date.now() / 1000 + 3600) - Date.now() / 1000), // Use session expiry
        path: '/',
      });

      // Set refresh token cookie
      if (session.refresh_token) {
        response.cookies.set('sb-refresh-token', session.refresh_token, {
          httpOnly: false, // Client needs access for Supabase client
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 30, // 30 days
          path: '/',
        });
      }

      // Store session in a temporary cookie that the client can read
      // This allows the client-side Supabase client to initialize with the session
      const sessionData = {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        expires_at: session.expires_at || Math.floor(Date.now() / 1000) + 3600,
        expires_in: session.expires_in || 3600,
        token_type: session.token_type || 'bearer',
        user: session.user
      };
      
      // Set session data cookie (non-httpOnly so client can read it)
      response.cookies.set('sb-session-data', JSON.stringify(sessionData), {
        httpOnly: false, // Client needs to read this
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60, // 60 seconds - just enough for client to read and store in localStorage
        path: '/',
      });

      // Handle password reset flow
      if (isPasswordReset) {
        console.log('✅ Password reset session established:', {
          email: session.user.email,
          userId: session.user.id
        });
        return response;
      }

      // Handle email verification and OAuth flows
      console.log('✅ User authenticated:', {
        email: session.user.email,
        userId: session.user.id,
        emailVerified: session.user.email_confirmed_at ? 'Yes' : 'No'
      });

      // Update user_profiles to mark email as verified (if email verification)
      if (session.user.email_confirmed_at) {
        try {
          await supabase
            .from('user_profiles')
            .update({ is_email_verified: true })
            .eq('id', session.user.id);
        } catch (profileError) {
          console.warn('Failed to update user profile verification status:', profileError);
        }
      }

      return response;
      
    } catch (error: any) {
      console.error('Auth callback exception:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name
      });
      return NextResponse.redirect(
        `${requestUrl.origin}/auth/error?message=${encodeURIComponent(error?.message || 'An error occurred during verification.')}`
      );
    }
  }

  // No code or error - redirect to home
  console.log('No code or error in callback, redirecting to home');
  return NextResponse.redirect(`${requestUrl.origin}/`);
}

