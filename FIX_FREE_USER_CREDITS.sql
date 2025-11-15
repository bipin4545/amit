-- Fix free user credits: Set all free users to have 3 credits instead of 50
-- Run this in Supabase SQL Editor

UPDATE user_profiles
SET credits = 3
WHERE subscription_plan = 'free' AND credits != 3;

-- Show results
SELECT
  (SELECT COUNT(*) FROM user_profiles WHERE subscription_plan = 'free') as total_free_users,
  (SELECT COUNT(*) FROM user_profiles WHERE subscription_plan = 'free' AND credits = 3) as free_users_with_3_credits,
  (SELECT COUNT(*) FROM user_profiles WHERE subscription_plan = 'free' AND credits = 50) as free_users_with_50_credits,
  (SELECT COUNT(*) FROM user_profiles WHERE subscription_plan = 'free' AND credits != 3) as free_users_with_wrong_credits;
