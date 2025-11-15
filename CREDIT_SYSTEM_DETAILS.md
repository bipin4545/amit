# 💳 Credit System Details

## 📊 **Credit Costs**

### **Story Generation:**
- **1 Credit** per story generation
- Har story generate karne par **1 credit** deduct hota hai

### **Other Features:**
- **Story Enhancement:** 5 Credits
- **AI Cover Generation:** 3 Credits  
- **Premium Features:** 2 Credits

---

## 🆓 **Free Plan**

### **Credits:**
- **Starting Credits:** 50 credits
- **Monthly Credits:** 50 credits/month

### **Story Generation:**
- **Cost per Story:** 1 credit
- **Stories per Month:** **3 stories** (limit)
- **Total Stories Possible:** 50 stories (agar limit na ho)

### **Limitations:**
- ✅ 3 stories per month maximum
- ✅ Basic story generation
- ✅ Limited AI enhancements (2 per month)
- ❌ No premium features

### **Example:**
- Free plan me 50 credits hain
- 1 story = 1 credit
- **Maximum 3 stories/month** (limit ke wajah se)
- Agar limit na ho to 50 stories generate kar sakte hain

---

## 💎 **Plus Plan ($4.99/month)**

### **Credits:**
- **Starting Credits:** 200 credits
- **Monthly Credits:** 200 credits/month

### **Story Generation:**
- **Cost per Story:** 1 credit
- **Stories per Month:** **Unlimited** ✅
- **Total Stories Possible:** 200 stories/month

### **Features:**
- ✅ Unlimited story generation
- ✅ Unlimited AI enhancements
- ✅ Premium features access
- ✅ Custom characters
- ✅ Priority support

### **Example:**
- Plus plan me 200 credits hain
- 1 story = 1 credit
- **200 stories/month** generate kar sakte hain
- No limit on number of stories

---

## 👑 **Premium Plan ($9.99/month)**

### **Credits:**
- **Starting Credits:** 500 credits
- **Monthly Credits:** 500 credits/month

### **Story Generation:**
- **Cost per Story:** 1 credit
- **Stories per Month:** **Unlimited** ✅
- **Total Stories Possible:** 500 stories/month

### **Features:**
- ✅ Everything in Plus
- ✅ 500 credits/month (2.5x more than Plus)
- ✅ Advanced AI features
- ✅ Export stories
- ✅ VIP support
- ✅ Beta access

### **Example:**
- Premium plan me 500 credits hain
- 1 story = 1 credit
- **500 stories/month** generate kar sakte hain
- No limit on number of stories

---

## 📈 **Summary Table**

| Plan | Price | Credits/Month | Cost/Story | Stories/Month | Monthly Limit |
|------|-------|---------------|------------|---------------|---------------|
| **Free** | $0 | 50 | 1 credit | **3 stories** | ✅ Limited |
| **Plus** | $4.99 | 200 | 1 credit | **200 stories** | ❌ Unlimited |
| **Premium** | $9.99 | 500 | 1 credit | **500 stories** | ❌ Unlimited |

---

## 💡 **Important Notes**

1. **Story Generation Cost:** 
   - Har story generate karne par **1 credit** deduct hota hai
   - Code me: `profile.credits < 1` check hota hai
   - Database me `deduct_user_credits` function 1 credit deduct karta hai

2. **Free Plan Limit:**
   - Free plan me **3 stories per month** ki limit hai
   - Agar 50 credits hain bhi, to sirf 3 stories hi generate kar sakte hain
   - Limit check: `subscription.limits.storiesPerMonth === 3`

3. **Credit System:**
   - Credits database me store hote hain (`user_profiles.credits`)
   - Har story generation par automatically deduct hote hain
   - Agar story save fail ho to credit refund ho jata hai

4. **Monthly Reset:**
   - Credits monthly reset nahi hote (accumulate hote rehte hain)
   - Free plan me story count limit monthly reset hota hai

---

## 🔧 **Code References**

### Credit Cost Definition:
```typescript
// app/lib/credit-system.ts
export const CREDIT_COSTS = {
  storyGeneration: 10,  // Note: Currently 1 credit used in API
  storyEnhancement: 5,
  aiCoverGeneration: 3,
  premiumFeatures: 2
};
```

### Actual Deduction in API:
```typescript
// app/api/stories/generate/route.ts
// Line 67-72: Checks if credits >= 1
if (profile.credits < 1) {
  return error;
}

// Line 74-82: Deducts 1 credit
await supabase.rpc('deduct_user_credits', {
  p_user_id: user.id,
  p_credits: 1,  // 1 credit per story
  p_description: 'Story generation'
});
```

### Free Plan Limits:
```typescript
// app/lib/credit-system.ts
{
  id: 'free',
  name: 'Free',
  credits: 50,
  limits: {
    storiesPerMonth: 3,  // 3 stories limit
    aiEnhancements: 2,
    premiumFeatures: false
  }
}
```

---

## ⚠️ **Current Implementation Note**

**Important:** Code me `CREDIT_COSTS.storyGeneration = 10` define hai, lekin actual API me **1 credit** deduct ho raha hai. 

Agar aap 10 credits per story chahte hain, to:
1. `app/api/stories/generate/route.ts` me `p_credits: 1` ko `p_credits: 10` change karein
2. Check condition `profile.credits < 1` ko `profile.credits < 10` change karein

Ya phir `CREDIT_COSTS.storyGeneration` ko `1` set karein to match current implementation.

