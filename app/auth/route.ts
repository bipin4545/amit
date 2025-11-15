import { NextRequest, NextResponse } from 'next/server';

/**
 * Handle Supabase auth redirects
 * Supabase redirects to /auth?mode=signin or /auth?mode=signup
 * This route redirects to the appropriate page
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const mode = requestUrl.searchParams.get('mode');
  const redirectTo = requestUrl.searchParams.get('redirectTo') || '/dashboard';
  
  // Handle different modes from Supabase
  if (mode === 'signin' || mode === 'login') {
    // Redirect to login page
    const loginUrl = new URL('/auth/login', requestUrl.origin);
    if (redirectTo && redirectTo !== '/dashboard') {
      loginUrl.searchParams.set('redirectTo', redirectTo);
    }
    return NextResponse.redirect(loginUrl);
  }
  
  if (mode === 'signup' || mode === 'register') {
    // Redirect to register page
    const registerUrl = new URL('/auth/register', requestUrl.origin);
    if (redirectTo && redirectTo !== '/dashboard') {
      registerUrl.searchParams.set('redirectTo', redirectTo);
    }
    return NextResponse.redirect(registerUrl);
  }
  
  if (mode === 'recovery' || mode === 'reset') {
    // Redirect to forgot password page
    return NextResponse.redirect(new URL('/auth/forgot-password', requestUrl.origin));
  }
  
  // Default: redirect to login if no mode specified
  const loginUrl = new URL('/auth/login', requestUrl.origin);
  if (redirectTo && redirectTo !== '/dashboard') {
    loginUrl.searchParams.set('redirectTo', redirectTo);
  }
  return NextResponse.redirect(loginUrl);
}

