// Multi-Payment Gateway Integration
// Note: Install packages with: npm install @stripe/stripe-js
// For demo mode, Stripe is optional

let loadStripe: any = null;
try {
  // Dynamic import for optional dependency
  const stripeModule = require('@stripe/stripe-js');
  loadStripe = stripeModule.loadStripe;
} catch (error) {
  console.warn('Stripe not available - running in demo mode');
}

interface PaymentConfig {
  stripePublishableKey: string;
  stripeSecretKey: string;
  paypalClientId: string;
  razorpayKeyId: string;
  successUrl: string;
  cancelUrl: string;
}

class PaymentManager {
  private static config: PaymentConfig | null = null;
  private static stripePromise: Promise<any> | null = null;
  private static paypalLoaded = false;
  private static razorpayLoaded = false;

  static initialize(config: PaymentConfig) {
    this.config = config;
    // Initialize Stripe only if available
    if (loadStripe && config.stripePublishableKey) {
      try {
        this.stripePromise = loadStripe(config.stripePublishableKey);
      } catch (error) {
        console.warn('Failed to initialize Stripe:', error);
      }
    }
  }

  // Stripe Integration
  static async createStripeSession(planId: 'plus' | 'premium', userId: string): Promise<{ sessionId: string; url: string }> {
    const response = await fetch('/api/payments/stripe/create-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId, userId })
    });

    if (!response.ok) {
      throw new Error('Failed to create Stripe session');
    }

    return response.json();
  }

  static async redirectToStripeCheckout(planId: 'plus' | 'premium', userId: string) {
    const { url } = await this.createStripeSession(planId, userId);
    window.location.href = url;
  }

  // PayPal Integration
  static async loadPayPal() {
    if (this.paypalLoaded) return;

    return new Promise<void>((resolve, reject) => {
      if (document.querySelector('script[src*="paypal"]')) {
        this.paypalLoaded = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${this.config?.paypalClientId}&currency=USD&components=buttons`;
      script.onload = () => {
        this.paypalLoaded = true;
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  static async renderPayPalButton(containerId: string, planId: string, amount: number, onSuccess: (details: any) => void) {
    await this.loadPayPal();

    if (!(window as any).paypal) {
      throw new Error('PayPal SDK not loaded');
    }

    (window as any).paypal.Buttons({
      createOrder: (data: any, actions: any) => {
        return actions.order.create({
          purchase_units: [{
            amount: {
              value: amount.toString(),
              currency_code: 'USD'
            },
            description: `SmutFinder ${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`
          }]
        });
      },
      onApprove: async (data: any, actions: any) => {
        const details = await actions.order.capture();
        onSuccess(details);
      },
      onError: (err: any) => {
        console.error('PayPal payment error:', err);
        throw new Error('PayPal payment failed');
      }
    }).render(`#${containerId}`);
  }

  // Razorpay Integration
  static async loadRazorpay() {
    if (this.razorpayLoaded) return;

    return new Promise<void>((resolve, reject) => {
      if (document.querySelector('script[src*="razorpay"]')) {
        this.razorpayLoaded = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        this.razorpayLoaded = true;
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  static async createRazorpayOrder(planId: string, amount: number, userId: string): Promise<any> {
    const response = await fetch('/api/payments/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId, amount, userId })
    });

    if (!response.ok) {
      throw new Error('Failed to create Razorpay order');
    }

    return response.json();
  }

  static async openRazorpayCheckout(planId: string, amount: number, userId: string, userEmail: string, userName: string) {
    await this.loadRazorpay();

    if (!(window as any).Razorpay) {
      throw new Error('Razorpay SDK not loaded');
    }

    const orderData = await this.createRazorpayOrder(planId, amount, userId);

    const options = {
      key: this.config?.razorpayKeyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'SmutStoryFinder.ai',
      description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan Subscription`,
      order_id: orderData.id,
      prefill: {
        name: userName,
        email: userEmail,
      },
      theme: {
        color: '#7c3aed'
      },
      handler: function (response: any) {
        // Handle successful payment
        window.location.href = `/payment/success?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}`;
      },
      modal: {
        ondismiss: function() {
          // Handle payment cancellation
          window.location.href = '/payment/cancel';
        }
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  }

  // Unified payment method
  static async processPayment(method: 'stripe' | 'paypal' | 'razorpay', planId: 'plus' | 'premium', userId: string, userEmail?: string, userName?: string) {
    switch (method) {
      case 'stripe':
        await this.redirectToStripeCheckout(planId, userId);
        break;

      case 'paypal':
        // PayPal is handled via button rendering
        break;

      case 'razorpay':
        const planPricing = this.getPlanPricing(planId);
        await this.openRazorpayCheckout(planId, planPricing.monthly.amount * 100, userId, userEmail || '', userName || '');
        break;

      default:
        throw new Error('Invalid payment method');
    }
  }

  // Get plan pricing
  static getPlanPricing(planId: string) {
    const plans = {
      plus: {
        monthly: { amount: 4.99, credits: 200 },
        annual: { amount: 39.99, credits: 200, savings: '20%' }
      },
      premium: {
        monthly: { amount: 9.99, credits: 500 },
        annual: { amount: 79.99, credits: 500, savings: '20%' }
      }
    };

    return plans[planId as keyof typeof plans] || null;
  }

  // Validate payment session
  static async validatePaymentSession(sessionId: string): Promise<boolean> {
    // In production, verify with Stripe that the session was successful
    // For demo, we'll just return true for sessions starting with 'cs_demo_'
    return sessionId.startsWith('cs_demo_');
  }
}

export { PaymentManager };
export type { PaymentConfig };
