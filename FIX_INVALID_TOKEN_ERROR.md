# 🔧 Fix: "Invalid Token" Error - Complete Solution

## 🐛 Problem

Getting "Invalid Token" error when clicking email verification or password reset links:
```
Error: invalid_token
Message: This verification link is invalid or expired. Please request a new verification email.
```

## ✅ Solution Steps

### Step 1: Verify Supabase Configuration (CRITICAL)

1. **Go to Supabase Dashboard** → **Authentication** → **URL Configuration**

2. **Site URL:**
   ```
   http://localhost:3000
   ```

3. **Redirect URLs** (MUST include EXACTLY):
   ```
   http://localhost:3000/auth/callback
   ```
   
   ⚠️ **Important:**
   - Must match EXACTLY (including http/https)
   - No trailing slashes
   - Case sensitive
   - Must include `/auth/callback` path

4. **Security Settings:**
   - ✅ **Allow implicit flow**: ON (enabled)
   - ❌ **Force PKCE**: OFF (disabled)

5. **Click "Save"**

---

### Step 2: Verify Environment Variables

Check `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**After updating `.env.local`:**
1. Stop server (Ctrl+C)
2. Restart: `npm run dev`
3. Try again

---

### Step 3: Request Fresh Verification Email

**Old links won't work!** You need a fresh link:

1. Go to: `http://localhost:3000/auth/resend-verification`
2. Enter your email
3. Click "Send Verification Email"
4. Wait 1-2 minutes
5. Check inbox (and spam folder)
6. **Click the NEW link immediately** (don't use old links)

---

### Step 4: Check Server Console Logs

When you click the verification link, check your terminal (where `npm run dev` is running) for:

```
Auth callback received: { hasCode: true, ... }
Calling exchangeCodeForSession...
Exchange result: { ... }
```

**Look for:**
- `errorCode`: The exact error code
- `errorMessage`: Detailed error message
- `fullError`: Complete error object

**Share these logs** if error persists.

---

## 🔍 Common Causes

### Cause 1: Redirect URL Mismatch (Most Common)

**Problem:** Supabase redirect URL doesn't match your callback route.

**Fix:**
- Supabase Dashboard → Authentication → URL Configuration
- Add: `http://localhost:3000/auth/callback`
- Make sure it matches EXACTLY (no trailing slash, correct protocol)

### Cause 2: Expired Link

**Problem:** Verification links expire after 24 hours.

**Fix:**
- Request a new verification email
- Use the link immediately (don't wait)

### Cause 3: Link Already Used

**Problem:** You already verified your email.

**Fix:**
- Try logging in: `http://localhost:3000/auth/login`
- If login works → Email is already verified ✅

### Cause 4: Wrong Environment Variables

**Problem:** `.env.local` has wrong or missing values.

**Fix:**
- Check `.env.local` exists
- Verify values are correct
- Restart server after changes

### Cause 5: Supabase Project Issues

**Problem:** Project paused, wrong credentials, or configuration issues.

**Fix:**
- Check Supabase Dashboard → Project is active
- Verify API keys are correct
- Check Authentication → Providers → Email is enabled

---

## 🛠️ Code Changes Made

### 1. Improved Error Logging ✅
- Added detailed console logs
- Better error detection
- More specific error messages

### 2. Better Session Handling ✅
- Improved cookie management
- Better session persistence
- Proper redirect handling

### 3. Enhanced Error Messages ✅
- User-friendly error messages
- Clear troubleshooting steps
- Action buttons for recovery

---

## 📝 Testing Checklist

After fixing, test these scenarios:

- [ ] **Fresh Registration:**
  1. Register new account
  2. Check email for verification link
  3. Click link immediately
  4. Should redirect to `/auth/verified` or `/dashboard`

- [ ] **Resend Verification:**
  1. Go to `/auth/resend-verification`
  2. Enter email
  3. Click "Send Verification Email"
  4. Check email and click new link
  5. Should work

- [ ] **Password Reset:**
  1. Go to `/auth/forgot-password`
  2. Enter email
  3. Check email for reset link
  4. Click link
  5. Should redirect to `/auth/reset-password`

- [ ] **Already Verified:**
  1. If email already verified, try logging in
  2. Should work without verification

---

## 🚨 Still Not Working?

If error persists after all steps:

1. **Check Server Console:**
   - Look for detailed error logs
   - Copy full error message
   - Share for debugging

2. **Verify Supabase Project:**
   - Project is active (not paused)
   - API keys are correct
   - Email provider is enabled

3. **Test with Fresh Account:**
   - Register completely new account
   - See if verification works
   - This helps isolate the issue

4. **Check Network:**
   - No firewall blocking Supabase
   - Internet connection stable
   - No VPN interfering

---

## 📞 Need Help?

**Share these details:**
1. Full error message from browser
2. Server console logs (from terminal)
3. Supabase Dashboard → Authentication → Logs screenshot
4. `.env.local` file structure (hide actual keys)

---

**Last Updated:** After fixing callback route and improving error handling

