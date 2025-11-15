# 🔐 OAuth with Authorization Code + PKCE Setup

This project uses **secure OAuth** with **Authorization Code + PKCE** flow for authentication.

---

## ✅ **What's Implemented**

### **1. Secure Callback Route** ✅
**File:** `app/auth/callback/route.ts`

- Uses `createRouteHandlerClient` from `@supabase/auth-helpers-nextjs`
- Automatically handles PKCE code exchange
- Sets secure httpOnly cookies
- No legacy token parsing - relies on `exchangeCodeForSession`

### **2. OAuth Login** ✅
**File:** `app/auth/login/page.tsx`

- Google OAuth button added
- Uses `signInWithOAuth` with proper redirect
- Redirects to `/auth/callback` for code exchange

### **3. Automatic Redirects** ✅

- **OAuth (Google)**: Redirects to `/admin` after successful login
- **Email Verification**: Redirects to `/auth/verified` after verification
- **Password Reset**: Redirects to `/auth/reset-password` after code exchange

---

## 🔧 **Supabase Configuration**

### **Required Settings:**

Go to **Supabase Dashboard** → **Authentication** → **URL Configuration**

#### **Site URL:**
```
Development: http://localhost:3000
Production:  https://yourdomain.com
```

#### **Redirect URLs:**
```
Development: http://localhost:3000/auth/callback
Production:  https://yourdomain.com/auth/callback
```

#### **Security Settings:**
- ✅ **Allow implicit flow**: ON (enabled)
  - Required for email verification and password reset flows
- ❌ **Force PKCE**: OFF (disabled)
  - Code flow with PKCE is automatically enforced by `exchangeCodeForSession`
  - Forcing PKCE breaks email verification flows

**Note:** The app automatically uses Authorization Code + PKCE for OAuth via `exchangeCodeForSession`. No manual PKCE configuration needed!

---

## 📦 **Dependencies**

```json
{
  "@supabase/supabase-js": "^2.39.0",
  "@supabase/auth-helpers-nextjs": "^0.8.7"
}
```

Install with:
```bash
npm install @supabase/auth-helpers-nextjs
```

---

## 🔄 **How It Works**

### **OAuth Flow (Google Login):**

1. User clicks "Continue with Google"
2. Redirected to Google OAuth
3. User authorizes
4. Google redirects to `/auth/callback?code=xxx`
5. Callback route calls `exchangeCodeForSession(code)`
6. PKCE code verifier automatically validated
7. Session created and stored in httpOnly cookies
8. User redirected to `/admin`

### **Email Verification Flow:**

1. User registers with email
2. Receives verification email
3. Clicks verification link → `/auth/callback?code=xxx&type=signup`
4. Callback route calls `exchangeCodeForSession(code)`
5. Session created and stored in httpOnly cookies
6. User redirected to `/auth/verified`

### **Password Reset Flow:**

1. User requests password reset
2. Receives reset email
3. Clicks reset link → `/auth/callback?code=xxx&type=recovery`
4. Callback route calls `exchangeCodeForSession(code)`
5. Session created and stored in httpOnly cookies
6. User redirected to `/auth/reset-password`

---

## 🛡️ **Security Features**

### **Implemented:**

- ✅ **Authorization Code Flow** - No tokens in URL
- ✅ **PKCE (Proof Key for Code Exchange)** - Automatic protection
- ✅ **httpOnly Cookies** - XSS protection
- ✅ **Secure Cookies** (production) - HTTPS only
- ✅ **SameSite Protection** - CSRF protection
- ✅ **No Client-Side Token Parsing** - All handled server-side

### **No Legacy Code:**

- ❌ No `window.location.hash` parsing
- ❌ No manual token extraction
- ❌ No client-side session creation
- ✅ All handled by `exchangeCodeForSession`

---

## 📝 **Code Changes Summary**

### **Before:**
```typescript
// Manual client creation
const supabase = createClient(url, key, { auth: { ... } });
const { session } = await supabase.auth.exchangeCodeForSession(code);
// Manual cookie setting
response.cookies.set('sb-access-token', session.access_token, {...});
```

### **After:**
```typescript
// Route handler client with automatic cookie management
const supabase = createRouteHandlerClient({ cookies });
const { error } = await supabase.auth.exchangeCodeForSession(code);
// Cookies automatically set by createRouteHandlerClient
```

---

## 🧪 **Testing**

### **Test OAuth Login:**

1. Go to `/auth/login`
2. Click "Continue with Google"
3. Authorize with Google
4. Should redirect to `/admin` ✅
5. Should be logged in ✅

### **Test Email Verification:**

1. Register new account
2. Check email for verification link
3. Click verification link
4. Should redirect to `/auth/verified` ✅
5. Should be logged in ✅

### **Test Password Reset:**

1. Go to `/auth/forgot-password`
2. Enter email and request reset
3. Check email for reset link
4. Click reset link
5. Should redirect to `/auth/reset-password` ✅
6. Should be able to set new password ✅

---

## ⚠️ **Important Notes**

1. **PKCE is Automatic**: No need to manually configure PKCE - `exchangeCodeForSession` handles it
2. **Don't Force PKCE**: Forcing PKCE in Supabase settings breaks email verification
3. **Allow Implicit Flow**: Must be enabled for email verification and password reset
4. **Redirect URLs**: Must match exactly (including protocol and path)
5. **Cookies**: Automatically managed by `createRouteHandlerClient` - no manual cookie setting needed

---

## 🚀 **Quick Start**

1. **Install dependency:**
   ```bash
   npm install @supabase/auth-helpers-nextjs
   ```

2. **Configure Supabase:**
   - Set Site URL
   - Add Redirect URLs
   - Enable "Allow implicit flow"
   - Disable "Force PKCE"

3. **Test:**
   - Try Google OAuth login
   - Try email verification
   - Check redirects work correctly

---

## 📚 **References**

- [Supabase Auth Helpers](https://github.com/supabase/auth-helpers)
- [OAuth 2.0 PKCE](https://oauth.net/2/pkce/)
- [Next.js App Router Auth](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)

