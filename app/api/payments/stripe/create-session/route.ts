import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import Stripe from 'stripe';

// Initialize Stripe
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  console.warn('STRIPE_SECRET_KEY is not configured. Subscription features will not work.');
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2024-11-20.acacia',
}) : null as any;

// Subscription plan pricing
const SUBSCRIPTION_PLANS = {
  plus: {
    priceId: process.env.STRIPE_PLUS_PRICE_ID || 'price_plus_demo',
    amount: 499, // $4.99 in cents
    name: 'SmutFinder Plus',
    credits: 200,
    interval: 'month'
  },
  premium: {
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID || 'price_premium_demo',
    amount: 999, // $9.99 in cents
    name: 'SmutFinder Premium',
    credits: 500,
    interval: 'month'
  }
};

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!stripe) {
      return NextResponse.json(
        { error: 'Payment service is not configured. Please contact support.' },
        { status: 503 }
      );
    }

    // Get authenticated user from request body
    const { planId, userId } = await request.json();

    if (!planId || !userId) {
      return NextResponse.json(
        { error: 'Plan ID and User ID are required' },
        { status: 400 }
      );
    }

    if (!SUBSCRIPTION_PLANS[planId as keyof typeof SUBSCRIPTION_PLANS]) {
      return NextResponse.json(
        { error: 'Invalid plan type' },
        { status: 400 }
      );
    }

    const selectedPlan = SUBSCRIPTION_PLANS[planId as keyof typeof SUBSCRIPTION_PLANS];

    // Get user profile for email
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('full_name')
      .eq('id', userId)
      .single();

    // Get user auth data for email
    const { data: { user }, error: authError } = await supabase.auth.admin.getUserById(userId);

    if (authError || !user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Create Stripe Checkout Session for subscription
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: selectedPlan.name,
              description: `${selectedPlan.credits} credits per month`,
            },
            unit_amount: selectedPlan.amount,
            recurring: {
              interval: selectedPlan.interval as 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/success?session_id={CHECKOUT_SESSION_ID}&plan=${planId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/account?tab=subscription`,
      customer_email: user.email,
      client_reference_id: userId,
      metadata: {
        user_id: userId,
        plan_id: planId,
        credits: selectedPlan.credits.toString()
      }
    });

    return NextResponse.json({
      success: true,
      url: session.url,
      session_id: session.id
    });

  } catch (error: any) {
    console.error('Stripe subscription session creation error:', error);

    return NextResponse.json(
      { error: error.message || 'Failed to create subscription session' },
      { status: 500 }
    );
  }
}
