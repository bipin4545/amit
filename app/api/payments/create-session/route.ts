import { NextRequest, NextResponse } from 'next/server';
import { PaymentManager } from '@/lib/payment';
import { AuthManager } from '@/lib/auth';

// Initialize payment config (in production, use environment variables)
PaymentManager.initialize({
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  paypalClientId: process.env.PAYPAL_CLIENT_ID || '',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  successUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/success`,
  cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/cancel`
});

export async function POST(request: NextRequest) {
  try {
    const { planId } = await request.json();

    // Validate user authentication
    const user = AuthManager.getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Validate plan
    if (!['plus', 'premium'].includes(planId)) {
      return NextResponse.json(
        { error: 'Invalid plan selected' },
        { status: 400 }
      );
    }

    // Create payment session
    const session = await PaymentManager.createStripeSession(planId, user.id);

    return NextResponse.json({
      sessionId: session.sessionId,
      url: session.url
    });

  } catch (error) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment session' },
      { status: 500 }
    );
  }
}
