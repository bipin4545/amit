import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

// Suppress "Auth session missing" console errors from Supabase (only for auth-related errors)
if (typeof window !== 'undefined') {
  const originalError = console.error;
  const originalWarn = console.warn;
  
  // Override console.error to filter Supabase auth session errors
  console.error = (...args: any[]) => {
    const errorString = String(args[0] || '');
    // Only suppress Supabase auth session errors, not other errors
    if (errorString.includes('Auth session missing') || 
        errorString.includes('AuthSessionMissingError') ||
        (errorString.includes('session missing') && errorString.includes('GoTrueClient'))) {
      // Silently ignore these errors (normal for public pages)
      return;
    }
    // Log all other errors normally
    originalError.apply(console, args);
  };
  
  // Also filter console.warn for similar messages
  console.warn = (...args: any[]) => {
    const warnString = String(args[0] || '');
    if (warnString.includes('Auth session missing') || 
        warnString.includes('AuthSessionMissingError')) {
      return;
    }
    originalWarn.apply(console, args);
  };
}

// Type-safe Supabase client with auth options
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // Disable session detection in URL to reduce warnings
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    storageKey: 'sb-auth-token',
    flowType: 'pkce',
  },
  global: {
    // Suppress auth session missing errors for public pages
    headers: {},
  },
})

// Helper function to get the current user (silently handles missing session)
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    // Silently ignore "Auth session missing" errors for public pages
    if (error) {
      const errorMessage = error.message || error.toString() || '';
      if (errorMessage.includes('session missing') || 
          errorMessage.includes('Auth session missing') ||
          errorMessage.includes('AuthSessionMissingError')) {
        // Normal for public pages, return null silently
        return null;
      }
      // Only log actual errors
      console.error('Error getting user:', error);
      return null;
    }
    return user
  } catch (error: any) {
    // Silently handle auth errors on public pages
    const errorMessage = error?.message || error?.toString() || '';
    if (errorMessage.includes('session missing') || 
        errorMessage.includes('Auth session missing') ||
        errorMessage.includes('AuthSessionMissingError')) {
      // Normal for public pages, return null silently
      return null;
    }
    console.error('Error getting user:', error)
    return null
  }
}

// Helper function to check if user is authenticated
export const isAuthenticated = async () => {
  const user = await getCurrentUser()
  return !!user
}

// Helper to get user profile
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  return data
}

// Helper to get current user's profile
export const getCurrentUserProfile = async () => {
  const user = await getCurrentUser()
  if (!user) return null
  return getUserProfile(user.id)
}
