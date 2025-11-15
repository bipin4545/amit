# 📧 Email Not Received - Troubleshooting Guide

## 🔍 **Quick Checks**

### **1. Check Spam/Junk Folder** ✅
- Most common issue!
- Check spam, junk, promotions, and social folders
- Mark as "Not Spam" if found

### **2. Wait 2-5 Minutes** ⏱️
- Emails can take a few minutes to arrive
- Don't resend immediately (rate limit: 1 email per 60 seconds)

### **3. Verify Email Address** ✉️
- Double-check the email address you entered
- Make sure there are no typos
- Try a different email address

### **4. Check if Already Verified** ✅
- Try logging in directly
- If login works, email is already verified!

---

## ⚙️ **Supabase Configuration (Most Important!)**

### **Step 1: Check Email Templates**

1. Go to **Supabase Dashboard**
2. Navigate to **Authentication** → **Email Templates**
3. Check **"Confirm signup"** template:
   - ✅ Should be **enabled**
   - ✅ Should have proper content
   - ✅ Should include verification link

### **Step 2: Check Email Provider Settings**

1. Go to **Authentication** → **Settings** → **Email**
2. Verify:
   - ✅ **Enable email confirmations**: ON
   - ✅ **Email provider**: Configured (SMTP or Supabase default)
   - ✅ **Rate limit**: Not too restrictive

### **Step 3: Check SMTP Configuration (If Using Custom SMTP)**

If you're using custom SMTP:
1. Go to **Project Settings** → **Auth** → **SMTP Settings**
2. Verify:
   - ✅ SMTP host, port, username, password are correct
   - ✅ From email address is valid
   - ✅ Test email sending works

### **Step 4: Check Rate Limits**

1. Go to **Authentication** → **Rate Limits**
2. Check:
   - ✅ Email sending rate limit is not too low
   - ✅ Not blocked by rate limiting

---

## 🐛 **Common Issues & Solutions**

### **Issue 1: "User not found" Error**

**Solution:**
- Make sure you've signed up first
- Check if email address is correct
- Try signing up again with the same email

### **Issue 2: "Rate limit exceeded"**

**Solution:**
- Wait 60 seconds before requesting again
- Don't spam the resend button
- Check Supabase rate limit settings

### **Issue 3: "Email already verified"**

**Solution:**
- Try logging in directly
- If login works, you're already verified!

### **Issue 4: No Error, But No Email**

**Possible Causes:**
1. **Supabase email not configured**
   - Check Email Templates are enabled
   - Check SMTP settings (if custom)
   
2. **Email provider blocking**
   - Some email providers block automated emails
   - Try a different email provider (Gmail, Outlook)
   
3. **Email in spam**
   - Check spam folder thoroughly
   - Add Supabase to contacts/whitelist

4. **Supabase project paused**
   - Check if Supabase project is active
   - Free tier projects pause after inactivity

---

## 🔧 **How to Fix in Supabase Dashboard**

### **Enable Email Confirmations:**

1. **Supabase Dashboard** → **Authentication** → **Settings**
2. Scroll to **"Email Auth"** section
3. Enable:
   - ✅ **Enable email confirmations**
   - ✅ **Enable email change confirmations** (optional)

### **Configure Email Templates:**

1. **Authentication** → **Email Templates**
2. Select **"Confirm signup"** template
3. Verify:
   - Template is enabled
   - Contains `{{ .ConfirmationURL }}` or similar
   - Redirect URL matches: `{{ .SiteURL }}/auth/callback`

### **Test Email Sending:**

1. **Authentication** → **Email Templates** → **"Confirm signup"**
2. Click **"Send test email"**
3. Check if test email arrives

---

## 📝 **Code-Side Checks**

### **Check Console Logs:**

Open browser console (F12) and check:
- ✅ No errors when clicking "Resend"
- ✅ Success message appears
- ✅ Check Network tab for API calls

### **Check Supabase Logs:**

1. **Supabase Dashboard** → **Logs** → **Auth Logs**
2. Look for:
   - Email sending attempts
   - Any errors
   - Rate limit warnings

---

## 🧪 **Testing Steps**

### **Test 1: Basic Resend**

1. Go to `/auth/resend-verification`
2. Enter your email
3. Click "Resend Verification Email"
4. Check for success message
5. Wait 2-5 minutes
6. Check email (including spam)

### **Test 2: Check Supabase Logs**

1. After clicking resend, immediately check:
   - **Supabase Dashboard** → **Logs** → **Auth Logs**
2. Look for:
   - ✅ Email sending log entry
   - ❌ Any error messages

### **Test 3: Try Different Email**

1. Use a different email provider (Gmail, Outlook)
2. Some providers block automated emails
3. Gmail usually works best

---

## 🚨 **If Still Not Working**

### **Option 1: Check Supabase Status**

1. Visit: https://status.supabase.com
2. Check if email service is operational
3. Check for any outages

### **Option 2: Use Supabase Default Email**

If using custom SMTP:
1. Try switching to Supabase default email
2. **Project Settings** → **Auth** → **SMTP Settings**
3. Disable custom SMTP temporarily
4. Test with default Supabase email

### **Option 3: Contact Support**

If nothing works:
1. Check Supabase documentation: https://supabase.com/docs/guides/auth
2. Check Supabase Discord/Forum
3. Contact Supabase support with:
   - Project ID
   - Email address used
   - Error messages from logs
   - Screenshots of settings

---

## ✅ **Quick Checklist**

Before reporting an issue, verify:

- [ ] Checked spam/junk folder
- [ ] Waited 2-5 minutes
- [ ] Verified email address is correct
- [ ] Tried logging in (might already be verified)
- [ ] Checked Supabase Email Templates are enabled
- [ ] Checked "Enable email confirmations" is ON
- [ ] Checked Supabase project is not paused
- [ ] Checked browser console for errors
- [ ] Checked Supabase Auth Logs
- [ ] Tried different email provider
- [ ] Checked rate limits

---

## 💡 **Pro Tips**

1. **Use Gmail for Testing**: Gmail usually receives Supabase emails reliably
2. **Check Supabase Logs First**: Always check Auth Logs before troubleshooting
3. **Wait Before Resending**: Don't spam resend button (rate limits apply)
4. **Verify Email in Supabase**: Check if user exists in Supabase Dashboard → Authentication → Users
5. **Test with Different Email**: Some email providers block automated emails

---

## 📚 **Additional Resources**

- [Supabase Email Auth Docs](https://supabase.com/docs/guides/auth/auth-email)
- [Supabase Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates)
- [Supabase SMTP Configuration](https://supabase.com/docs/guides/auth/auth-smtp)

---

**Still having issues?** Check Supabase Dashboard → Authentication → Email Templates and verify everything is configured correctly!

