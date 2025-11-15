# 🔗 Invalid Link Error - Troubleshooting Guide

## 🐛 **Problem**

Getting "Invalid Link" error when clicking email verification link.

---

## 🔍 **Step 1: Check Server Console Logs**

When you click the verification link, check your **server console** (where `npm run dev` is running) for:

```
Auth callback received: { ... }
Calling exchangeCodeForSession...
Exchange result: { ... }
Code exchange error: { ... }
```

**Look for:**
- Actual error message from Supabase
- Error code (e.g., `invalid_token`, `expired_token`)
- Full error details

---

## ✅ **Step 2: Verify Supabase Redirect URL**

### **Critical Check:**

1. **Supabase Dashboard** → **Authentication** → **URL Configuration**
2. **Redirect URLs** must include **EXACTLY**:
   ```
   http://localhost:3000/auth/callback
   ```
   
   ⚠️ **Important:**
   - Must match **EXACTLY** (case-sensitive)
   - No trailing slash
   - Must include `/auth/callback` path
   - Protocol must match (`http://` for localhost)

3. **Site URL** must be:
   ```
   http://localhost:3000
   ```

---

## 📧 **Step 3: Check Email Template Redirect URL**

1. **Supabase Dashboard** → **Authentication** → **Email Templates**
2. Select **"Confirm signup"** template
3. Check the template content:
   - Should contain: `{{ .ConfirmationURL }}` or `{{ .SiteURL }}/auth/callback`
   - Verify the redirect URL in the template matches your callback route

---

## 🔧 **Step 4: Common Issues & Fixes**

### **Issue 1: Redirect URL Mismatch**

**Symptoms:**
- "Invalid Link" error
- Code exchange fails

**Fix:**
1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Add redirect URL: `http://localhost:3000/auth/callback`
3. Make sure it matches **EXACTLY** (no trailing slash, correct protocol)
4. Save changes
5. Request new verification email

### **Issue 2: Code Expired**

**Symptoms:**
- Link worked before but now shows "Invalid Link"
- Code might be expired

**Fix:**
1. Request a **new verification email**
2. Click the link within 24 hours
3. Don't use old links

### **Issue 3: Code Already Used**

**Symptoms:**
- Clicked link multiple times
- Shows "Invalid Link" or "Already Used"

**Fix:**
1. Try logging in directly (might already be verified)
2. If login works, email is already verified
3. If login fails, request new verification email

### **Issue 4: Email Template Issue**

**Symptoms:**
- Link in email doesn't point to correct URL
- Link is malformed

**Fix:**
1. Check Email Template in Supabase
2. Verify template contains: `{{ .ConfirmationURL }}`
3. Or manually set: `{{ .SiteURL }}/auth/callback`
4. Save template
5. Request new email

---

## 🧪 **Step 5: Debug Steps**

### **1. Check the Actual Link in Email**

Open the verification email and check:
- Does the link start with your Supabase project URL?
- Does it contain `?code=...` parameter?
- Does it redirect to `/auth/callback`?

**Example of correct link:**
```
https://your-project.supabase.co/auth/v1/verify?token=xxx&type=signup&redirect_to=http://localhost:3000/auth/callback
```

### **2. Check Server Logs**

When clicking the link, check server console for:
```javascript
Auth callback received: {
  hasCode: true,  // Should be true
  hasError: false, // Should be false
  url: '...'      // Check the full URL
}

Exchange result: {
  hasSession: false,  // If false, check error
  hasError: true,     // If true, check errorMessage
  errorMessage: '...' // This tells you the real issue
}
```

### **3. Test with Fresh Email**

1. Request a **brand new** verification email
2. Wait 1-2 minutes
3. Click the link immediately
4. Check if it works

---

## 🔐 **Step 6: Verify Supabase Settings**

### **Check These Settings:**

1. **Authentication** → **URL Configuration**:
   - ✅ Site URL: `http://localhost:3000`
   - ✅ Redirect URLs: `http://localhost:3000/auth/callback`
   - ✅ Allow implicit flow: **ON**
   - ❌ Force PKCE: **OFF**

2. **Authentication** → **Email Templates**:
   - ✅ "Confirm signup" template is **enabled**
   - ✅ Template contains verification link
   - ✅ Redirect URL in template matches callback route

3. **Authentication** → **Settings** → **Email**:
   - ✅ Enable email confirmations: **ON**
   - ✅ Email provider is configured

---

## 🛠️ **Step 7: Manual Test**

### **Test 1: Check Redirect URL**

1. Copy the verification link from email
2. Open in browser
3. Check if it redirects to: `http://localhost:3000/auth/callback?code=...`
4. If not, the redirect URL in Supabase is wrong

### **Test 2: Check Code Parameter**

1. Click verification link
2. Check browser address bar
3. Should see: `/auth/callback?code=xxx&type=signup`
4. If `code` is missing, email template issue

### **Test 3: Check Server Response**

1. Open browser DevTools (F12)
2. Go to Network tab
3. Click verification link
4. Check the `/auth/callback` request:
   - Status code
   - Response
   - Any errors

---

## 📝 **Step 8: Common Error Messages**

### **"Invalid token"**
- Code is expired or already used
- **Fix:** Request new verification email

### **"Code has expired"**
- Link is older than 24 hours
- **Fix:** Request new verification email

### **"Redirect URL mismatch"**
- Redirect URL in Supabase doesn't match
- **Fix:** Update redirect URL in Supabase Dashboard

### **"User not found"**
- Account doesn't exist
- **Fix:** Sign up again

---

## ✅ **Quick Checklist**

Before reporting issue, verify:

- [ ] Redirect URL in Supabase: `http://localhost:3000/auth/callback`
- [ ] Site URL in Supabase: `http://localhost:3000`
- [ ] Email template contains verification link
- [ ] Requested **fresh** verification email
- [ ] Clicked link within 24 hours
- [ ] Checked server console logs
- [ ] Checked browser console (F12)
- [ ] Tried different email address
- [ ] Verified email address is correct
- [ ] Checked spam folder

---

## 🚨 **If Still Not Working**

### **Check Server Console:**

Look for these logs when clicking verification link:
```
Auth callback received: { ... }
Calling exchangeCodeForSession...
Exchange result: { ... }
Code exchange error: { ... }
```

**Share these logs** to identify the exact issue.

### **Check Supabase Logs:**

1. **Supabase Dashboard** → **Logs** → **Auth Logs**
2. Look for:
   - Email sending attempts
   - Code exchange attempts
   - Any errors

---

## 💡 **Pro Tips**

1. **Always use fresh links** - Don't reuse old verification links
2. **Check redirect URL matches exactly** - Even a small difference breaks it
3. **Wait 1-2 minutes** after requesting email before clicking
4. **Check server logs first** - They show the real error
5. **Test with Gmail** - Some email providers block automated emails

---

**Need more help?** Check the server console logs and share the error details!

