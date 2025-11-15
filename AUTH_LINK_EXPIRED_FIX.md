# 🔧 Fix: "Link Expired" Error on Fresh Verification Links

## 🐛 Problem

User is getting "Link Expired" error even when clicking on a fresh verification link.

## 🔍 Root Causes

1. **Redirect URL Mismatch** (Most Common)
   - Supabase redirect URL doesn't match exactly
   - Missing callback URL in Supabase settings
   - Protocol mismatch (http vs https)

2. **Code Exchange Failure**
   - Network issues
   - Supabase service unavailable
   - Invalid code format

3. **Configuration Issues**
   - Wrong Supabase credentials
   - Missing environment variables
   - Incorrect Site URL setting

## ✅ Solutions

### **Step 1: Verify Supabase Redirect URL Configuration**

1. Go to **Supabase Dashboard** → **Authentication** → **URL Configuration**

2. **Site URL** should be:
   ```
   http://localhost:3000
   ```
   (or your production URL)

3. **Redirect URLs** must include EXACTLY:
   ```
   http://localhost:3000/auth/callback
   ```
   
   ⚠️ **Important:**
   - Must match EXACTLY (including http/https)
   - No trailing slashes
   - Case sensitive
   - Must include `/auth/callback` path

4. **For Production**, add:
   ```
   https://your-domain.com/auth/callback
   ```

### **Step 2: Check Environment Variables**

Make sure `.env.local` has:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### **Step 3: Verify Email Settings**

1. Go to **Authentication** → **Providers** → **Email**
2. Check:
   - ✅ Email provider enabled
   - ✅ Confirm email enabled
   - ✅ Email verification expiration: 24 hours (or longer)

### **Step 4: Check Console Logs**

When clicking verification link, check browser console and server logs for:
- Actual error message from Supabase
- Code exchange result
- Redirect URL being used

## 🔧 Code Changes Made

### **1. Improved Error Detection**
- More precise error type detection
- Only marks as "expired" when explicitly stated
- Shows actual error message for debugging

### **2. Better Logging**
- Logs full error details
- Shows code prefix (for debugging)
- Logs exchange result

### **3. Enhanced Error Page**
- Shows actual error message
- Development mode shows debug info
- Troubleshooting tips

## 🧪 Testing Steps

1. **Register a new user**
2. **Check email** for verification link
3. **Click link immediately** (within 1 minute)
4. **Check browser console** for errors
5. **Check server logs** for detailed error info

## 📋 Common Error Messages & Solutions

### **"expired_token" or "Link Expired"**
- **Cause:** Redirect URL mismatch or actually expired
- **Fix:** 
  1. Verify redirect URL in Supabase matches exactly
  2. Check if link is actually >24 hours old
  3. Request new verification email

### **"invalid_token" or "Invalid Link"**
- **Cause:** Code corrupted or wrong format
- **Fix:**
  1. Make sure you copied entire link
  2. Check if link was clicked before
  3. Request new verification email

### **"access_denied" or "Already Used"**
- **Cause:** Link already used for verification
- **Fix:**
  1. Try logging in directly
  2. Email is already verified

### **Generic Error**
- **Cause:** Network issue or Supabase service problem
- **Fix:**
  1. Check internet connection
  2. Try again in a few minutes
  3. Check Supabase status page

## 🎯 Quick Fix Checklist

- [ ] Redirect URL added to Supabase: `http://localhost:3000/auth/callback`
- [ ] Site URL set correctly in Supabase
- [ ] Environment variables configured
- [ ] Email provider enabled in Supabase
- [ ] Email verification enabled
- [ ] Tested with fresh verification link
- [ ] Checked browser console for errors
- [ ] Checked server logs for details

## 🔍 Debug Mode

In development, the error page now shows:
- Error type
- Actual error message
- Troubleshooting tips

Check the error page for debug information when testing.

## 📞 Still Not Working?

1. **Check Supabase Logs:**
   - Go to Supabase Dashboard → Logs
   - Look for authentication errors

2. **Verify Code Format:**
   - Code should be in URL: `?code=xxx`
   - Should be long alphanumeric string

3. **Test Direct Link:**
   - Copy full URL from email
   - Paste in browser
   - Check what error appears

4. **Contact Support:**
   - Share error message from console
   - Share Supabase project URL
   - Share exact redirect URL configured

---

**Most Common Fix:** Add `http://localhost:3000/auth/callback` to Supabase Redirect URLs list!

