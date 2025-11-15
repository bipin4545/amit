# ⚡ API Routes - Quick Summary

Fast reference for all API endpoints.

---

## 🎨 **Story Generation**

```typescript
// Generate story
POST /api/stories/generate
Body: { tropes, tone, characters, setting, pace, spiciness }
→ Returns: { story, credits_remaining }

// Check status
GET /api/stories/generate
→ Returns: { credits, can_generate }
```

---

## 💳 **Payments**

```typescript
// Create checkout
POST /api/payments/create-session
Body: { packageType: 'starter' | 'popular' | 'premium' | 'ultimate' }
→ Returns: { checkout_url }

// Get packages
GET /api/payments/create-session
→ Returns: { packages }

// Webhook (Stripe calls this)
POST /api/payments/webhook
```

---

## 👤 **User Profile**

```typescript
// Get profile
GET /api/users/profile
→ Returns: { profile with stats }

// Update profile
PUT /api/users/profile
Body: { username, full_name, bio, avatar_url, ... }
→ Returns: { profile }
```

---

## ❤️ **Social Features**

```typescript
// Like
POST /api/social/like
Body: { storyId OR blogPostId OR commentId }

// Unlike
DELETE /api/social/like
Body: { storyId OR blogPostId OR commentId }

// Follow
POST /api/social/follow
Body: { targetUserId }

// Unfollow
DELETE /api/social/follow
Body: { targetUserId }
```

---

## 👨‍💼 **Admin** (Admin Only)

```typescript
// Dashboard stats
GET /api/admin/dashboard
→ Returns: { overview, recent }

// Give/deduct credits
POST /api/admin/users/credits
Body: { targetUserId, credits, reason, action: 'add'|'deduct' }

// Feature story
POST /api/admin/stories/feature
Body: { storyId, isFeatured }
```

---

## 🔑 **Authentication Header**

All routes (except webhook) need:

```typescript
headers: {
  'Authorization': `Bearer ${supabaseToken}`
}
```

Get token:
```typescript
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;
```

---

## 📦 **Credit Packages**

| Package | Credits | Price |
|---------|---------|-------|
| starter | 10 | $4.99 |
| popular | 25 | $9.99 |
| premium | 50 | $17.99 |
| ultimate | 100 | $29.99 |

---

## 🚀 **Quick Start Example**

```typescript
// Generate a story
const response = await fetch('/api/stories/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tropes: ['enemies-to-lovers'],
    tone: ['romantic'],
    characters: ['CEO', 'Assistant'],
    setting: ['office'],
    orientation: ['M/F'],
    pace: 'Medium Story (1000-2000 words)',
    spiciness: 'Moderate'
  })
});

const { story, credits_remaining } = await response.json();
```

---

## ❌ **What DOESN'T Need API Routes**

Direct Supabase (already protected by RLS):

```typescript
// ✅ Reading public stories
supabase.from('stories').select('*').eq('is_public', true)

// ✅ Updating own profile
supabase.from('user_profiles').update({...}).eq('id', userId)

// ✅ Adding comments
supabase.from('comments').insert({...})

// ✅ Bookmarking
supabase.from('bookmarks').insert({...})
```

---

## 🎯 **Files Created**

1. `app/api/stories/generate/route.ts` - AI generation
2. `app/api/payments/create-session/route.ts` - Stripe checkout
3. `app/api/payments/webhook/route.ts` - Payment webhooks
4. `app/api/users/profile/route.ts` - User management
5. `app/api/social/like/route.ts` - Like system
6. `app/api/social/follow/route.ts` - Follow system
7. `app/api/admin/dashboard/route.ts` - Admin dashboard
8. `app/api/admin/users/credits/route.ts` - Credit management
9. `app/api/admin/stories/feature/route.ts` - Feature stories

**Total: 9 API Route Files** ✅

---

## 📚 **Documentation**

- `API_ROUTES_DOCUMENTATION.md` - Complete detailed docs
- `API_ROUTES_SUMMARY.md` - This quick reference

---

**All routes are production-ready!** 🚀

