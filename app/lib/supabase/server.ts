import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Get Supabase URL and service role key from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Validate that required environment variables are set
if (!supabaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
}

if (!supabaseServiceRoleKey) {
  throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable')
}

// Create a function that returns the Supabase server client
// This ensures cookies() is only called within request contexts
export function createSupabaseServerClient() {
  return createServerClient(supabaseUrl, supabaseServiceRoleKey, {
    cookies: {
      async getAll() {
        return (await cookies()).getAll()
      },
      async setAll(cookiesToSet) {
        const cookieStore = await cookies()
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options)
        )
      },
    },
  })
}

// For backward compatibility, create a proxy that lazily initializes the client
let supabaseInstance: ReturnType<typeof createServerClient> | null = null

export const supabase = new Proxy({} as ReturnType<typeof createServerClient>, {
  get(target, prop) {
    if (!supabaseInstance) {
      supabaseInstance = createSupabaseServerClient()
    }
    const value = (supabaseInstance as any)[prop]
    return typeof value === 'function' ? value.bind(supabaseInstance) : value
  }
})

// Export the client as default for convenience
export default supabase
