# 🛣️ API Routes Documentation

Complete guide to all API endpoints for Story AI Finder Hub.

---

## 📋 Table of Contents

1. [Story Generation](#1-story-generation)
2. [Payment Processing](#2-payment-processing)
3. [User Management](#3-user-management)
4. [Social Features](#4-social-features)
5. [Admin Dashboard](#5-admin-dashboard)
6. [Authentication](#authentication)
7. [Usage Examples](#usage-examples)

---

## 🔐 Authentication

All API routes (except webhooks) require authentication header:

```typescript
headers: {
  'Authorization': `Bearer ${supabaseToken}`,
  'Content-Type': 'application/json'
}
```

Get token:
```typescript
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;
```

---

## 1. Story Generation

### `POST /api/stories/generate`

Generate AI story using OpenAI.

**Request:**
```typescript
{
  tropes: string[],           // e.g., ['enemies-to-lovers', 'forced-proximity']
  tone: string[],             // e.g., ['romantic', 'passionate']
  characters: string[],       // e.g., ['CEO', 'Assistant']
  setting: string[],          // e.g., ['modern', 'office']
  orientation: string[],      // e.g., ['M/F', 'M/M']
  pace: string,              // 'Short Story (500-1000 words)', etc.
  spiciness: string,         // 'Mild', 'Moderate', 'Spicy', etc.
  customInput?: string       // Additional instructions
}
```

**Response:**
```typescript
{
  success: true,
  story: {
    id: string,
    title: string,
    content: string,
    word_count: number,
    reading_time: number,
    created_at: string
  },
  credits_remaining: number,
  message: string
}
```

**Errors:**
- `401` - Not authenticated
- `402` - Not enough credits
- `500` - Generation failed (credit refunded)

**Example:**
```typescript
const response = await fetch('/api/stories/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    tropes: ['enemies-to-lovers'],
    tone: ['romantic', 'passionate'],
    characters: ['CEO', 'Assistant'],
    setting: ['modern', 'office'],
    orientation: ['M/F'],
    pace: 'Medium Story (1000-2000 words)',
    spiciness: 'Moderate',
    customInput: 'Focus on witty banter'
  })
});

const data = await response.json();
console.log('Story generated:', data.story.title);
console.log('Credits left:', data.credits_remaining);
```

---

### `GET /api/stories/generate`

Check generation status and credits.

**Response:**
```typescript
{
  credits: number,
  subscription_plan: string,
  stories_generated: number,
  can_generate: boolean
}
```

---

## 2. Payment Processing

### `POST /api/payments/create-session`

Create Stripe checkout session.

**Request:**
```typescript
{
  packageType: 'starter' | 'popular' | 'premium' | 'ultimate'
}
```

**Packages:**
- `starter`: 10 credits for $4.99
- `popular`: 25 credits for $9.99
- `premium`: 50 credits for $17.99
- `ultimate`: 100 credits for $29.99

**Response:**
```typescript
{
  success: true,
  checkout_url: string,      // Redirect user here
  session_id: string,
  transaction_id: string
}
```

**Example:**
```typescript
const response = await fetch('/api/payments/create-session', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    packageType: 'popular' // 25 credits
  })
});

const { checkout_url } = await response.json();
window.location.href = checkout_url; // Redirect to Stripe
```

---

### `GET /api/payments/create-session`

Get available credit packages.

**Response:**
```typescript
{
  packages: {
    starter: { credits: 10, price: 499, name: string, description: string },
    popular: { credits: 25, price: 999, name: string, description: string },
    premium: { credits: 50, price: 1799, name: string, description: string },
    ultimate: { credits: 100, price: 2999, name: string, description: string }
  }
}
```

---

### `POST /api/payments/webhook`

Stripe webhook handler (server-side only).

**Note:** This endpoint is called by Stripe automatically. Don't call it from frontend!

Handles:
- `checkout.session.completed` - Credits added automatically
- `checkout.session.expired` - Transaction marked as cancelled
- `payment_intent.payment_failed` - Transaction marked as failed

---

## 3. User Management

### `GET /api/users/profile`

Get current user's profile with stats.

**Response:**
```typescript
{
  profile: {
    id: string,
    username: string,
    full_name: string,
    bio: string,
    avatar_url: string,
    credits: number,
    subscription_plan: string,
    role: string,
    stats: {
      total_stories: number,
      published_stories: number,
      followers: number,
      following: number,
      stories_generated: number,
      total_views: number,
      total_likes: number
    },
    created_at: string
  }
}
```

**Example:**
```typescript
const response = await fetch('/api/users/profile', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const { profile } = await response.json();
console.log(`Credits: ${profile.credits}`);
console.log(`Stories: ${profile.stats.total_stories}`);
```

---

### `PUT /api/users/profile`

Update user profile.

**Request:**
```typescript
{
  username?: string,          // 3-20 chars, alphanumeric + underscore
  full_name?: string,
  bio?: string,
  avatar_url?: string,
  favorite_genres?: string[],
  default_spiciness?: number, // 1-5
  default_pace?: string
}
```

**Response:**
```typescript
{
  success: true,
  message: string,
  profile: UserProfile
}
```

**Example:**
```typescript
await fetch('/api/users/profile', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'newusername',
    bio: 'I love writing stories!',
    favorite_genres: ['Romance', 'Fantasy']
  })
});
```

---

## 4. Social Features

### `POST /api/social/like`

Like a story, blog post, or comment.

**Request:**
```typescript
{
  storyId?: string,      // Provide exactly ONE
  blogPostId?: string,
  commentId?: string
}
```

**Response:**
```typescript
{
  success: true,
  message: string
}
```

**Example:**
```typescript
// Like a story
await fetch('/api/social/like', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ storyId: 'story-uuid' })
});
```

---

### `DELETE /api/social/like`

Unlike content.

**Request:**
```typescript
{
  storyId?: string,
  blogPostId?: string,
  commentId?: string
}
```

**Example:**
```typescript
// Unlike a story
await fetch('/api/social/like', {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ storyId: 'story-uuid' })
});
```

---

### `POST /api/social/follow`

Follow a user.

**Request:**
```typescript
{
  targetUserId: string
}
```

**Response:**
```typescript
{
  success: true,
  message: string
}
```

**Example:**
```typescript
await fetch('/api/social/follow', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ targetUserId: 'user-uuid' })
});
```

---

### `DELETE /api/social/follow`

Unfollow a user.

**Request:**
```typescript
{
  targetUserId: string
}
```

---

## 5. Admin Dashboard

⚠️ **All admin routes require `role: 'admin'` in user profile**

### `GET /api/admin/dashboard`

Get complete dashboard statistics.

**Response:**
```typescript
{
  overview: {
    users: {
      total: number,
      new_this_month: number,
      active: number,
      growth: number  // percentage
    },
    stories: {
      total: number,
      published: number,
      total_views: number,
      total_likes: number
    },
    blogs: {
      total: number,
      published: number
    },
    revenue: {
      total: number,           // in dollars
      transactions: number,
      credits_sold: number
    },
    engagement: {
      comments: number,
      likes: number,
      bookmarks: number,
      follows: number
    }
  },
  recent: {
    users: User[],            // Last 5
    stories: Story[],         // Last 5
    transactions: Transaction[] // Last 10
  }
}
```

**Example:**
```typescript
const response = await fetch('/api/admin/dashboard', {
  headers: { 'Authorization': `Bearer ${adminToken}` }
});

const { overview } = await response.json();
console.log(`Total Users: ${overview.users.total}`);
console.log(`Revenue: $${overview.revenue.total}`);
```

---

### `POST /api/admin/users/credits`

Add or deduct credits from a user.

**Request:**
```typescript
{
  targetUserId: string,
  credits: number,          // 1-1000
  reason: string,
  action: 'add' | 'deduct'
}
```

**Response:**
```typescript
{
  success: true,
  message: string,
  user: {
    id: string,
    username: string,
    full_name: string,
    credits: number  // Updated balance
  }
}
```

**Example:**
```typescript
// Give bonus credits
await fetch('/api/admin/users/credits', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    targetUserId: 'user-uuid',
    credits: 50,
    reason: 'Welcome bonus',
    action: 'add'
  })
});
```

---

### `POST /api/admin/stories/feature`

Feature or unfeature a story.

**Request:**
```typescript
{
  storyId: string,
  isFeatured: boolean
}
```

**Response:**
```typescript
{
  success: true,
  message: string,
  story: {
    id: string,
    title: string,
    is_featured: boolean
  }
}
```

**Example:**
```typescript
// Feature a story
await fetch('/api/admin/stories/feature', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    storyId: 'story-uuid',
    isFeatured: true
  })
});
```

---

## 🔧 Authentication

Authentication is handled by Supabase Auth (already implemented in `app/lib/auth.ts`).

**No API routes needed for:**
- Sign Up
- Login
- Logout
- Password Reset
- Email Verification

These use Supabase Auth directly from frontend!

---

## 📊 Usage Examples

### Complete Story Generation Flow

```typescript
// 1. Check credits
const statusRes = await fetch('/api/stories/generate', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { credits, can_generate } = await statusRes.json();

if (!can_generate) {
  // Redirect to purchase credits
  window.location.href = '/checkout';
  return;
}

// 2. Generate story
const generateRes = await fetch('/api/stories/generate', {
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

const { story, credits_remaining } = await generateRes.json();

// 3. Show story to user
console.log(`Title: ${story.title}`);
console.log(`Content: ${story.content}`);
console.log(`Credits left: ${credits_remaining}`);
```

---

### Complete Payment Flow

```typescript
// 1. Get available packages
const packagesRes = await fetch('/api/payments/create-session');
const { packages } = await packagesRes.json();

// Display packages to user...

// 2. User selects package
const selectedPackage = 'popular'; // 25 credits

// 3. Create checkout session
const sessionRes = await fetch('/api/payments/create-session', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    packageType: selectedPackage
  })
});

const { checkout_url } = await sessionRes.json();

// 4. Redirect to Stripe
window.location.href = checkout_url;

// 5. After payment, Stripe redirects back to:
// /payment/success?session_id=xxx&transaction_id=xxx

// 6. Credits are automatically added by webhook!
```

---

### Complete Social Interaction Flow

```typescript
// Like a story
const likeStory = async (storyId: string) => {
  await fetch('/api/social/like', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ storyId })
  });
  
  // Counter auto-updates via trigger
  // Notification auto-created for story author
};

// Follow a user
const followUser = async (targetUserId: string) => {
  await fetch('/api/social/follow', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ targetUserId })
  });
  
  // Notification auto-created for followed user
};
```

---

## 🛡️ Security Features

### Automatic Protections:

1. **Authentication Check** - All routes verify token
2. **Credit Deduction** - Atomic operation (can't exploit)
3. **Admin Verification** - Double-check for admin routes
4. **Audit Logging** - All admin actions logged
5. **Credit Refund** - Auto-refund if generation fails
6. **Rate Limiting** - OpenAI handles API limits
7. **Row Level Security** - Database protects data

### Error Handling:

All routes return consistent error format:
```typescript
{
  error: string,  // Human-readable error message
  status: number  // HTTP status code
}
```

---

## 🚀 Environment Variables Required

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# OpenAI
OPENAI_API_KEY=sk-xxx

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 📝 Notes

### Direct Supabase (No API Route Needed):

These operations can be done directly from frontend:
- Reading public stories
- Updating own profile (basic fields)
- Commenting
- Bookmarking
- Getting user's own data

### API Routes Required For:

- ✅ AI Story Generation (OpenAI key)
- ✅ Payment Processing (Stripe key)
- ✅ Admin Operations (extra security)
- ✅ Complex business logic

---

## 🎯 Summary

**API Routes Created:**

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/stories/generate` | POST, GET | AI story generation |
| `/api/payments/create-session` | POST, GET | Create Stripe checkout |
| `/api/payments/webhook` | POST | Handle Stripe webhooks |
| `/api/users/profile` | GET, PUT | User profile management |
| `/api/social/like` | POST, DELETE | Like/unlike content |
| `/api/social/follow` | POST, DELETE | Follow/unfollow users |
| `/api/admin/dashboard` | GET | Admin dashboard stats |
| `/api/admin/users/credits` | POST | Give/deduct credits |
| `/api/admin/stories/feature` | POST | Feature stories |

**Total:** 9 API route files created!

---

**Ready to use! 🚀**

All API routes are production-ready with:
- ✅ Authentication
- ✅ Error handling
- ✅ Validation
- ✅ Security
- ✅ Logging (admin actions)
- ✅ Auto-refunds (failed payments)
- ✅ Type safety (TypeScript)

---

**Need More APIs?**

Additional endpoints you might want:
- Notifications API (mark as read)
- Comments API (create/delete)
- Bookmark API (add/remove)
- Search API (advanced filters)
- Analytics API (user stats)

Let me know if you need any of these! 😊

