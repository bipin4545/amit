# 📊 Subscription Limits Update

## ✅ **Changes Made**

### **1. Updated Subscription Plans**

#### **Free Plan:**
- **Stories per Day:** 2 stories (daily limit)
- **Default Plan:** ✅ Yes (all new users get free plan)
- **Credits:** 50 credits
- **Upgrade Modal:** Shows when 2 stories generated in a day

#### **Plus Plan ($4.99/month):**
- **Stories per Month:** 50 stories
- **Credits:** 200 credits/month
- **Features:** Unlimited AI enhancements, Priority support

#### **Premium Plan ($9.99/month):**
- **Stories per Month:** 150 stories
- **Credits:** 500 credits/month
- **Features:** Everything in Plus + Advanced features

---

## 🔧 **Files Modified**

### **1. `app/lib/credit-system.ts`**
- Updated `SubscriptionPlan` interface to include `storiesPerDay`
- Free plan: `storiesPerDay: 2`
- Plus plan: `storiesPerMonth: 50`
- Premium plan: `storiesPerMonth: 150`

### **2. `app/api/stories/generate/route.ts`**
- Added daily story count check for free plan
- Added monthly story count check for Plus (50) and Premium (150)
- Returns limit reached error with details for upgrade modal

### **3. `app/components/UpgradeModal.tsx` (NEW)**
- Beautiful upgrade modal component
- Shows current plan and story count
- Displays Plus and Premium plans with features
- Redirects to checkout on upgrade

### **4. `app/create/page.tsx`**
- Integrated UpgradeModal
- Handles limit reached errors
- Shows modal when free plan reaches 2 stories/day
- Uses `/api/stories/generate` endpoint with authentication

### **5. `supabase_complete_database.sql`**
- Updated default credits: 10 → 50
- Updated subscription_plan CHECK: `('free', 'premium', 'vip')` → `('free', 'plus', 'premium')`
- Updated `handle_new_user()` function to set `subscription_plan = 'free'` and `credits = 50`

---

## 🎯 **How It Works**

### **Free Plan Flow:**
1. User generates 1st story → ✅ Success
2. User generates 2nd story → ✅ Success
3. User tries to generate 3rd story → ❌ **Upgrade Modal Appears**

### **Plus Plan Flow:**
1. User can generate up to 50 stories per month
2. After 50 stories → Error message (upgrade to Premium)

### **Premium Plan Flow:**
1. User can generate up to 150 stories per month
2. After 150 stories → Error message (contact support)

---

## 📋 **Database Updates Needed**

Run this SQL in Supabase SQL Editor to update existing database:

```sql
-- Update subscription_plan CHECK constraint
ALTER TABLE user_profiles 
DROP CONSTRAINT IF EXISTS user_profiles_subscription_plan_check;

ALTER TABLE user_profiles 
ADD CONSTRAINT user_profiles_subscription_plan_check 
CHECK (subscription_plan IN ('free', 'plus', 'premium'));

-- Update default credits for new users
ALTER TABLE user_profiles 
ALTER COLUMN credits SET DEFAULT 50;

-- Update handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, username, credits, subscription_plan)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    split_part(NEW.email, '@', 1) || '_' || substr(NEW.id::text, 1, 8),
    50,  -- Default 50 credits for free plan
    'free'  -- Default to free plan
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update existing users to free plan if null
UPDATE user_profiles 
SET subscription_plan = 'free' 
WHERE subscription_plan IS NULL OR subscription_plan NOT IN ('free', 'plus', 'premium');
```

---

## ✅ **Testing Checklist**

- [ ] Free plan user generates 2 stories → ✅ Works
- [ ] Free plan user tries 3rd story → ✅ Upgrade modal shows
- [ ] Plus plan user generates 50 stories → ✅ Works
- [ ] Plus plan user tries 51st story → ✅ Error message
- [ ] Premium plan user generates 150 stories → ✅ Works
- [ ] Premium plan user tries 151st story → ✅ Error message
- [ ] New user registration → ✅ Gets free plan by default
- [ ] Upgrade modal redirects to checkout → ✅ Works

---

## 🎉 **Summary**

✅ Free plan: 2 stories per day (upgrade modal after 2)
✅ Plus plan: 50 stories per month
✅ Premium plan: 150 stories per month
✅ Default plan: Free (all new users)
✅ Upgrade modal: Shows when limit reached
✅ Database: Updated to support new limits

