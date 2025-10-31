// Subscription and Credit System
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  credits: number;
  features: string[];
  limits: {
    storiesPerMonth: number;
    aiEnhancements: number;
    premiumFeatures: boolean;
  };
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    credits: 50,
    features: ['Basic story generation', 'Limited enhancements', 'Community support'],
    limits: {
      storiesPerMonth: 3,
      aiEnhancements: 2,
      premiumFeatures: false
    }
  },
  {
    id: 'plus',
    name: 'Plus',
    price: 4.99,
    credits: 200,
    features: ['Unlimited story generation', 'AI story enhancement', 'Priority support', 'Custom characters'],
    limits: {
      storiesPerMonth: -1, // unlimited
      aiEnhancements: -1,
      premiumFeatures: true
    }
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 9.99,
    credits: 500,
    features: ['Everything in Plus', 'Advanced AI features', 'Export stories', 'VIP support', 'Beta access'],
    limits: {
      storiesPerMonth: -1,
      aiEnhancements: -1,
      premiumFeatures: true
    }
  }
];

// Credit costs
export const CREDIT_COSTS = {
  storyGeneration: 10,
  storyEnhancement: 5,
  aiCoverGeneration: 3,
  premiumFeatures: 2
};

// Credit management utilities
export class CreditManager {
  static getCredits(): number {
    if (typeof window === 'undefined') return 50; // SSR fallback

    // Get current user
    const userStr = localStorage.getItem('auth_user');
    if (!userStr) return 50; // No user logged in

    const user = JSON.parse(userStr);
    const userCreditsKey = `user_credits_${user.id}`;
    return parseInt(localStorage.getItem(userCreditsKey) || '50');
  }

  static setCredits(credits: number): void {
    if (typeof window === 'undefined') return;

    const userStr = localStorage.getItem('auth_user');
    if (!userStr) return;

    const user = JSON.parse(userStr);
    const userCreditsKey = `user_credits_${user.id}`;
    localStorage.setItem(userCreditsKey, credits.toString());
  }

  static deductCredits(amount: number): boolean {
    const currentCredits = this.getCredits();
    if (currentCredits >= amount) {
      this.setCredits(currentCredits - amount);
      return true;
    }
    return false;
  }

  static addCredits(amount: number): void {
    const currentCredits = this.getCredits();
    this.setCredits(currentCredits + amount);
  }

  static getSubscription() {
    if (typeof window === 'undefined') return SUBSCRIPTION_PLANS[0];

    const userStr = localStorage.getItem('auth_user');
    if (!userStr) return SUBSCRIPTION_PLANS[0];

    const user = JSON.parse(userStr);
    const userPlanKey = `user_subscription_${user.id}`;
    const planId = localStorage.getItem(userPlanKey) || 'free';
    return SUBSCRIPTION_PLANS.find(plan => plan.id === planId) || SUBSCRIPTION_PLANS[0];
  }

  static setSubscription(planId: string): void {
    if (typeof window === 'undefined') return;

    const userStr = localStorage.getItem('auth_user');
    if (!userStr) return;

    const user = JSON.parse(userStr);
    const userPlanKey = `user_subscription_${user.id}`;
    const currentPlan = this.getSubscription();

    localStorage.setItem(userPlanKey, planId);

    // Update credits based on plan change
    const newPlan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
    if (newPlan) {
      const currentCredits = this.getCredits();
      const newPlanCredits = newPlan.credits;

      // For upgrades, add the difference; for downgrades, set to new plan amount
      if (currentPlan.credits < newPlanCredits) {
        // Upgrade: add the difference
        this.setCredits(currentCredits + (newPlanCredits - currentPlan.credits));
      } else if (currentPlan.credits > newPlanCredits) {
        // Downgrade: set to new plan amount (keep existing credits if more than plan allows)
        this.setCredits(Math.max(currentCredits, newPlanCredits));
      }
      // If same plan, credits stay the same
    }
  }

  static canUseFeature(feature: 'storyGeneration' | 'storyEnhancement' | 'aiCoverGeneration' | 'premiumFeatures'): boolean {
    const subscription = this.getSubscription();
    const credits = this.getCredits();

    // Check credit requirements
    if (credits < CREDIT_COSTS[feature]) {
      return false;
    }

    // Check subscription limits
    switch (feature) {
      case 'storyGeneration':
        return subscription.limits.storiesPerMonth === -1 || subscription.limits.storiesPerMonth > 0;
      case 'storyEnhancement':
        return subscription.limits.aiEnhancements === -1 || subscription.limits.aiEnhancements > 0;
      case 'premiumFeatures':
        return subscription.limits.premiumFeatures;
      default:
        return true;
    }
  }

  // Initialize user credits on first login
  static initializeUserCredits(): void {
    const userStr = localStorage.getItem('auth_user');
    if (!userStr) return;

    const user = JSON.parse(userStr);
    const userCreditsKey = `user_credits_${user.id}`;

    if (!localStorage.getItem(userCreditsKey)) {
      // First time user - give them free credits
      this.setCredits(50);
    }
  }
}
