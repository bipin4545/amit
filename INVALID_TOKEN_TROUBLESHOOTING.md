# 🔍 Invalid Token Error - Troubleshooting Guide

## Error Message
```
Error: invalid_token
Message: This verification link is invalid or expired. Please request a new verification email.
```

## ✅ Quick Fix

### Step 1: Request a New Verification Email

1. Go to: `http://localhost:3000/auth/resend-verification`
2. Enter your email address
3. Click "Send Verification Email"
4. Check your inbox (and spam folder)
5. Click the **NEW** link from the email (don't use old links)

---

## 🔍 Why This Happens

### Common Causes:

1. **Link Expired** ⏰
   - Verification links expire after **24 hours**
   - Old links won't work

2. **Link Already Used** ✅
   - If you already verified, the link becomes invalid
   - Try logging in instead

3. **Incomplete Link** 📋
   - Link was cut off when copying
   - Make sure you copied the entire URL

4. **Supabase Configuration** ⚙️
   - Redirect URL not configured correctly
   - PKCE settings mismatch

---

## 🛠️ Detailed Troubleshooting

### Check 1: Server Console Logs

**Open your terminal** where `npm run dev` is running and look for:

```
Auth callback received: { hasCode: true, ... }
Calling exchangeCodeForSession...
Exchange result: { hasError: true, errorMessage: ... }
```

**What to look for:**
- `errorCode`: Should show the exact error code
- `errorMessage`: Should show detailed error message
- `fullError`: Complete error object

**Share these logs** if the error persists.

---

### Check 2: Supabase Dashboard Configuration

1. **Go to Supabase Dashboard** → Your Project
2. **Authentication** → **URL Configuration**
3. **Verify these settings:**

   ```
   Site URL: http://localhost:3000
   
   Redirect URLs:
   ✅ http://localhost:3000/auth/callback
   ✅ http://localhost:3000/auth/verified
   ✅ http://localhost:3000/auth/reset-password
   ```

4. **Check Email Templates:**
   - Go to **Authentication** → **Email Templates**
   - **Confirm signup** template should have:
     ```
     <a href="{{ .ConfirmationURL }}">Confirm your email</a>
     ```
   - **Reset password** template should have:
     ```
     <a href="{{ .ConfirmationURL }}">Reset Password</a>
     ```

---

### Check 3: Environment Variables

**Verify `.env.local` file exists and has correct values:**

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**After updating `.env.local`:**
1. **Stop the server** (Ctrl+C)
2. **Restart:** `npm run dev`
3. **Try again**

---

### Check 4: Email Delivery

**If you're not receiving emails:**

1. **Check Spam Folder** 📧
2. **Check Supabase Email Logs:**
   - Supabase Dashboard → **Authentication** → **Logs**
   - Look for your email in the logs
   - Check if email was sent successfully

3. **Verify Email Provider:**
   - Supabase uses their own email service by default
   - For production, configure custom SMTP

---

## 🔄 Step-by-Step Recovery

### Option 1: Request New Email (Recommended)

1. Go to: `http://localhost:3000/auth/resend-verification`
2. Enter your email
3. Click "Send Verification Email"
4. Wait 1-2 minutes
5. Check inbox (and spam)
6. Click the **NEW** link immediately

### Option 2: Try Logging In

If you think you're already verified:

1. Go to: `http://localhost:3000/auth/login`
2. Enter your email and password
3. If login works → Email is already verified ✅
4. If login fails → Request new verification email

### Option 3: Check Server Logs

1. **Open terminal** (where `npm run dev` is running)
2. **Click the verification link** from email
3. **Look for these logs:**
   ```
   Auth callback received: { ... }
   Calling exchangeCodeForSession...
   Exchange result: { ... }
   ```
4. **Copy the full error** and share it

---

## 🚨 Still Not Working?

### If the error persists after trying all steps:

1. **Check Server Console:**
   - Look for detailed error logs
   - Copy the full error message
   - Share it for debugging

2. **Verify Supabase Project:**
   - Make sure project is active
   - Check if project has any restrictions
   - Verify API keys are correct

3. **Test with Fresh Account:**
   - Try registering a new account
   - See if verification works for new account
   - This helps isolate the issue

---

## 📝 Common Error Patterns

### Pattern 1: "Invalid token"
```
Error: invalid_token
```
**Solution:** Link expired or already used. Request new email.

### Pattern 2: "Expired token"
```
Error: expired_token
```
**Solution:** Link expired. Request new email.

### Pattern 3: "Link already used"
```
Error: access_denied
```
**Solution:** Try logging in. Email might already be verified.

### Pattern 4: "Code exchange failed"
```
Error: general
Message: Failed to verify email
```
**Solution:** Check server logs for detailed error. Verify Supabase configuration.

---

## ✅ Success Indicators

**When verification works, you should see:**
- Redirect to `/auth/verified` page
- Success message: "Email verified successfully!"
- Ability to log in immediately

---

## 📞 Need More Help?

**Share these details:**
1. Full error message from browser
2. Server console logs (from terminal)
3. Supabase Dashboard → Authentication → Logs screenshot
4. `.env.local` file (hide actual keys, just show structure)

---

**Last Updated:** After fixing hydration error and improving error logging

