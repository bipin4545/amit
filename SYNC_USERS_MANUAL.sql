-- Sync users from auth.users to user_profiles
-- Run this in Supabase SQL Editor

INSERT INTO user_profiles (
  id,
  username,
  full_name,
  credits,
  subscription_plan,
  role,
  is_email_verified,
  last_login,
  created_at,
  updated_at
)
SELECT
  au.id,
  COALESCE(
    au.raw_user_meta_data->>'username',
    split_part(au.email, '@', 1) || '_' || substr(au.id::text, 1, 8)
  ) as username,
  COALESCE(
    au.raw_user_meta_data->>'name',
    au.raw_user_meta_data->>'full_name',
    split_part(au.email, '@', 1)
  ) as full_name,
  50 as credits,
  'free' as subscription_plan,
  'user' as role,
  CASE WHEN au.email_confirmed_at IS NOT NULL THEN true ELSE false END as is_email_verified,
  au.last_sign_in_at as last_login,
  au.created_at,
  au.created_at as updated_at
FROM auth.users au
WHERE NOT EXISTS (
  SELECT 1 FROM user_profiles up WHERE up.id = au.id
)
ON CONFLICT (id) DO NOTHING;

-- Show results
SELECT
  (SELECT COUNT(*) FROM auth.users) as total_auth_users,
  (SELECT COUNT(*) FROM user_profiles) as total_profiles,
  (SELECT COUNT(*) FROM user_profiles WHERE created_at > NOW() - INTERVAL '1 minute') as newly_created_profiles;
