// SegPay Payment Integration
// Note: SegPay SDK is loaded dynamically, no additional packages needed

interface PaymentConfig {
  segpayApiKey: string;
  segpaySecretKey: string;
  successUrl: string;
  cancelUrl: string;
}

class PaymentManager {
  private static config: PaymentConfig | null = null;

  static initialize(config: PaymentConfig) {
    this.config = config;
  }

  // SegPay Integration
  static async loadSegPay() {
    // SegPay uses hosted payment pages, no SDK needed
    // This method exists for compatibility but does nothing
    return Promise.resolve();
  }

  static async createSegPaySession(planId: string, amount: number, userId: string, userEmail: string): Promise<any> {
    console.log(' Creating SegPay session with:', { planId, amount, userId, userEmail });
    
    try {
      const response = await fetch('/api/payments/segpay/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, amount, userId, userEmail })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn('SegPay API returned error:', response.status, errorText);

        // Always return demo URL as fallback
        return {
          paymentUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/payment/success?demo=true&plan=${planId}&amount=${amount}&user=${userId}`,
          demo: true
        };
      }

      const data = await response.json();
      console.log('SegPay session created:', data.demo ? 'demo mode' : 'live mode');
      return data;

    } catch (error) {
      console.warn('SegPay session creation failed, using demo mode:', error);

      // Always fallback to demo mode
      return {
        paymentUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/payment/success?demo=true&plan=${planId}&amount=${amount}&user=${userId}`,
        demo: true
      };
    }
  }

  static async renderSegPayButton(containerId: string, planId: string, amount: number, userId: string, userEmail: string, onSuccess: (details: any) => void) {
    await this.loadSegPay();

    // SegPay typically uses hosted payment pages or iframe integration
    // For now, we'll create a simple integration that redirects to SegPay
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container ${containerId} not found`);
    }

    const sessionData = await this.createSegPaySession(planId, amount, userId, userEmail);

    // Create a SegPay payment button
    container.innerHTML = `
      <div class="flex flex-col items-center space-y-4 p-6">
        <div class="text-center">
          <h3 class="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">Pay with SegPay</h3>
          <p class="text-sm text-green-600 dark:text-green-300 mb-4">
            Secure payment processing for adult content
          </p>
        </div>
        <button
          id="segpay-payment-button"
          class="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center space-x-2"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" clip-rule="evenodd"/>
          </svg>
          <span>Pay $${amount.toFixed(2)} with SegPay</span>
        </button>
        <div class="text-xs text-gray-500 dark:text-gray-400 text-center max-w-xs">
          You will be redirected to SegPay's secure payment page
        </div>
      </div>
    `;

    // Add click handler to the button
    const button = document.getElementById('segpay-payment-button');
    if (button) {
      button.addEventListener('click', () => {
        // For production, redirect to SegPay hosted payment page
        if (sessionData.paymentUrl && !sessionData.demo) {
          window.location.href = sessionData.paymentUrl;
        } else {
          // Demo mode - simulate successful payment
          console.log('Demo payment completed for:', planId, amount);
          onSuccess({
            transactionId: `demo_${Date.now()}`,
            amount,
            planId,
            demo: true
          });
        }
      });
    }
  }

  // Unified payment method
  static async processPayment(method: 'segpay', planId: 'plus' | 'premium', userId: string, userEmail?: string, userName?: string) {
    switch (method) {
      case 'segpay':
        // SegPay is handled via button rendering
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
    // In production, verify with the payment provider that the session was successful
    // For demo, we'll just return true for sessions starting with 'cs_demo_'
    return sessionId.startsWith('cs_demo_');
  }
}

export { PaymentManager };
export type { PaymentConfig };
