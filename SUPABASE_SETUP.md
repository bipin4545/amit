# Supabase Setup Guide

To fix the login page at `http://localhost:3000/auth/login`, you need to configure Supabase authentication. The app has been updated to use real Supabase authentication instead of the mock localStorage system.

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Fill in your project details:
   - Name: `story-ai-finder-hub`
   - Database Password: Choose a strong password
   - Region: Select the closest region to you

## Step 2: Get Your Supabase Credentials

1. After your project is created, go to Settings → API
2. Copy the following values:
   - **Project URL**: `https://your-project-id.supabase.co`
   - **anon/public key**: The public key starting with `eyJ...`

## Step 3: Configure Environment Variables

Create a `.env.local` file in your project root with the following content:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key-here

# OpenAI API Key (required for AI features)
OPENAI_API_KEY=your-openai-api-key-here

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Replace the placeholder values with your actual Supabase credentials.

## Step 4: Configure Supabase Authentication

1. In your Supabase dashboard, go to **Authentication** → **URL Configuration**
2. Configure the following:

   **Site URL:**
   - Development: `http://localhost:3000`
   - Production: `https://yourdomain.com` (your production domain)

   **Redirect URLs:**
   - Development: `http://localhost:3000/auth/callback`
   - Production: `https://yourdomain.com/auth/callback`
   
   **Security Settings:**
   - **Allow implicit flow**: ON (enabled) - This allows email verification and password reset flows
   - **Force PKCE**: OFF (disabled) - Code flow with PKCE is automatically enforced by `exchangeCodeForSession`, but forcing it breaks email verification
   - **Note**: The app uses Authorization Code + PKCE flow for OAuth (Google login) automatically via `exchangeCodeForSession`

3. **Enable email confirmations**: Turn this on for production

## Step 5: Test the Login

1. Start your development server: `npm run dev`
2. Visit `http://localhost:3000/auth/login`
3. Try registering a new account
4. Check your email for verification
5. Try logging in with the verified account

## Troubleshooting

- **"Invalid login credentials"**: Make sure your Supabase credentials are correct
- **"Email not verified"**: Check your email for the verification link
- **Connection errors**: Ensure your Supabase project is active and not paused

## Optional: Database Setup

If you want to use the full features (stories, subscriptions, etc.), you'll also need to set up the database tables. Check the project's database migration files or create the tables manually in your Supabase SQL editor.

## Next Steps

After authentication is working, you can:
- Set up payment gateways for subscriptions
- Configure OpenAI API for story generation
- Deploy to production

Need help? Check the Supabase documentation at https://supabase.com/docs
