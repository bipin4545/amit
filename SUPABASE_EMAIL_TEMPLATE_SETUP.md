# 📧 Supabase Email Template Setup Guide

## ✅ **Current Email Template**

Your Supabase email template shows:
```html
<h2>Reset Password</h2>
<p>Follow this link to reset the password for your user:</p>
<p><a href="{{ .ConfirmationURL }}">Reset Password</a></p>
```

This is **CORRECT**! ✅

The `{{ .ConfirmationURL }}` variable automatically includes:
- The verification/reset code
- The redirect URL you configured
- All necessary parameters

---

## 🔧 **How It Works**

### **Email Verification Template:**

1. **Template Variable:** `{{ .ConfirmationURL }}`
2. **Supabase automatically generates:**
   ```
   https://your-project.supabase.co/auth/v1/verify?token=xxx&type=signup&redirect_to=http://localhost:3000/auth/callback
   ```
3. **User clicks link** → Redirects to `/auth/callback?code=xxx&type=signup`
4. **Callback route** exchanges code for session

### **Password Reset Template:**

1. **Template Variable:** `{{ .ConfirmationURL }}`
2. **Supabase automatically generates:**
   ```
   https://your-project.supabase.co/auth/v1/verify?token=xxx&type=recovery&redirect_to=http://localhost:3000/auth/callback
   ```
3. **User clicks link** → Redirects to `/auth/callback?code=xxx&type=recovery`
4. **Callback route** exchanges code for session and redirects to `/auth/reset-password`

---

## ⚙️ **Required Supabase Configuration**

### **Step 1: URL Configuration**

**Supabase Dashboard** → **Authentication** → **URL Configuration**

#### **Site URL:**
```
http://localhost:3000
```
(For production: `https://yourdomain.com`)

#### **Redirect URLs:**
```
http://localhost:3000/auth/callback
```
(For production: `https://yourdomain.com/auth/callback`)

⚠️ **Critical:** Must match **EXACTLY** - no trailing slash, correct protocol!

---

### **Step 2: Email Templates**

**Supabase Dashboard** → **Authentication** → **Email Templates**

#### **Confirm signup Template:**

**Subject:**
```
Confirm your signup
```

**Body (HTML):**
```html
<h2>Confirm Your Email</h2>
<p>Click the link below to verify your email address:</p>
<p><a href="{{ .ConfirmationURL }}">Verify Email</a></p>
<p>Or copy and paste this link in your browser:</p>
<p>{{ .ConfirmationURL }}</p>
<p>This link will expire in 24 hours.</p>
```

**Key Points:**
- ✅ Use `{{ .ConfirmationURL }}` - this is the magic variable
- ✅ Supabase automatically adds code and redirect URL
- ✅ No need to manually construct the URL

#### **Reset Password Template:**

**Subject:**
```
Reset Your Password
```

**Body (HTML):**
```html
<h2>Reset Password</h2>
<p>Follow this link to reset the password for your user:</p>
<p><a href="{{ .ConfirmationURL }}">Reset Password</a></p>
<p>Or copy and paste this link in your browser:</p>
<p>{{ .ConfirmationURL }}</p>
<p>This link will expire in 1 hour.</p>
```

**Key Points:**
- ✅ Use `{{ .ConfirmationURL }}` - same variable works for all flows
- ✅ Supabase automatically adds `type=recovery` parameter
- ✅ Redirects to your configured callback URL

---

## 🔍 **How {{ .ConfirmationURL }} Works**

### **What Supabase Generates:**

When you use `{{ .ConfirmationURL }}`, Supabase automatically creates:

**For Email Verification:**
```
https://[your-project].supabase.co/auth/v1/verify?token=[code]&type=signup&redirect_to=http://localhost:3000/auth/callback
```

**For Password Reset:**
```
https://[your-project].supabase.co/auth/v1/verify?token=[code]&type=recovery&redirect_to=http://localhost:3000/auth/callback
```

### **What Happens When User Clicks:**

1. User clicks link in email
2. Supabase verifies the token
3. Supabase redirects to your `redirect_to` URL with `code` parameter:
   ```
   http://localhost:3000/auth/callback?code=xxx&type=signup
   ```
4. Your callback route (`app/auth/callback/route.ts`) receives the code
5. Callback route exchanges code for session
6. User is redirected to appropriate page

---

## ✅ **Verification Checklist**

### **Email Template:**
- [ ] Uses `{{ .ConfirmationURL }}` (not hardcoded URL)
- [ ] Template is enabled
- [ ] Subject line is clear
- [ ] Body includes the link

### **Supabase Settings:**
- [ ] Site URL: `http://localhost:3000`
- [ ] Redirect URLs: `http://localhost:3000/auth/callback`
- [ ] Allow implicit flow: **ON**
- [ ] Force PKCE: **OFF**
- [ ] Enable email confirmations: **ON**

### **Code Configuration:**
- [ ] `app/auth/callback/route.ts` handles `?code=` parameter
- [ ] `app/lib/auth.ts` sets `emailRedirectTo` correctly
- [ ] Callback route exchanges code for session

---

## 🐛 **Common Issues**

### **Issue 1: Link Doesn't Work**

**Possible Causes:**
1. Redirect URL mismatch
2. Site URL mismatch
3. Template not using `{{ .ConfirmationURL }}`

**Fix:**
1. Check Supabase → Authentication → URL Configuration
2. Verify redirect URL matches exactly: `http://localhost:3000/auth/callback`
3. Make sure template uses `{{ .ConfirmationURL }}` (not hardcoded URL)

### **Issue 2: "Invalid Link" Error**

**Possible Causes:**
1. Code expired (older than 24 hours)
2. Code already used
3. Redirect URL doesn't match

**Fix:**
1. Request fresh verification email
2. Click link within 24 hours
3. Verify redirect URL in Supabase matches callback route

### **Issue 3: Redirects to Wrong Page**

**Possible Causes:**
1. Redirect URL not configured
2. Callback route not handling correctly

**Fix:**
1. Check Supabase redirect URLs include `/auth/callback`
2. Verify callback route exists and works
3. Check server logs for redirect path

---

## 📝 **Template Variables Available**

Supabase provides these variables in email templates:

- `{{ .ConfirmationURL }}` - Full verification/reset link (USE THIS!)
- `{{ .SiteURL }}` - Your site URL (e.g., `http://localhost:3000`)
- `{{ .Email }}` - User's email address
- `{{ .Token }}` - Verification token (usually not needed)
- `{{ .TokenHash }}` - Hashed token (usually not needed)

**Best Practice:** Always use `{{ .ConfirmationURL }}` - it includes everything!

---

## 🎯 **Quick Setup**

### **For Email Verification:**

1. **Supabase Dashboard** → **Authentication** → **Email Templates**
2. Select **"Confirm signup"**
3. Use this template:
   ```html
   <h2>Verify Your Email</h2>
   <p>Click here to verify: <a href="{{ .ConfirmationURL }}">Verify Email</a></p>
   ```
4. Save template

### **For Password Reset:**

1. **Supabase Dashboard** → **Authentication** → **Email Templates**
2. Select **"Reset password"**
3. Use this template:
   ```html
   <h2>Reset Password</h2>
   <p>Click here to reset: <a href="{{ .ConfirmationURL }}">Reset Password</a></p>
   ```
4. Save template

---

## ✅ **Your Current Setup**

Based on what you showed:
- ✅ Template uses `{{ .ConfirmationURL }}` - **CORRECT!**
- ✅ Template structure is good

**What to Check:**
1. **Redirect URL** in Supabase → Authentication → URL Configuration
2. Must be: `http://localhost:3000/auth/callback`
3. **Site URL** must be: `http://localhost:3000`

---

## 🚨 **If Still Not Working**

1. **Check Supabase Logs:**
   - Dashboard → Logs → Auth Logs
   - Look for email sending and code exchange attempts

2. **Check Server Console:**
   - Look for callback route logs
   - Check error messages

3. **Test with Fresh Email:**
   - Request new verification email
   - Click link immediately
   - Check if it works

---

**Your template is correct!** The issue is likely in Supabase URL Configuration. Make sure redirect URL matches exactly!

