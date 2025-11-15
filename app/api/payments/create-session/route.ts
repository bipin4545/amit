import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import Stripe from 'stripe';
import type { Transaction, InsertTransaction } from '@/lib/database.types';

// Initialize Stripe
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  console.warn('STRIPE_SECRET_KEY is not configured. Payment features will not work.');
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: '2024-11-20.acacia',
}) : null as any;

// Credit packages
const CREDIT_PACKAGES = {
  starter: {
    credits: 10,
    price: 499, // $4.99 in cents
    name: 'Starter Pack',
    description: '10 story generations'
  },
  popular: {
    credits: 25,
    price: 999, // $9.99 in cents
    name: 'Popular Pack',
    description: '25 story generations'
  },
  premium: {
    credits: 50,
    price: 1799, // $17.99 in cents
    name: 'Premium Pack',
    description: '50 story generations'
  },
  ultimate: {
    credits: 100,
    price: 2999, // $29.99 in cents
    name: 'Ultimate Pack',
    description: '100 story generations'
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

    // 1. Get authenticated user
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // 2. Get package from request
    const { packageType } = await request.json();

    if (!packageType || !CREDIT_PACKAGES[packageType as keyof typeof CREDIT_PACKAGES]) {
      return NextResponse.json(
        { error: 'Invalid package type' },
        { status: 400 }
      );
    }

    const selectedPackage = CREDIT_PACKAGES[packageType as keyof typeof CREDIT_PACKAGES];

    // 3. Get user profile
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('username, full_name')
      .eq('id', user.id)
      .single();

    // 4. Create pending transaction
    const transactionData: InsertTransaction = {
      user_id: user.id,
      type: 'credit_purchase',
      amount: selectedPackage.price,
      currency: 'USD',
      credits: selectedPackage.credits,
      payment_method: 'stripe',
      payment_id: null,
      status: 'pending',
      description: `Purchase: ${selectedPackage.name}`,
      metadata: {
        package_type: packageType,
        package_name: selectedPackage.name
      }
    };

    // Note: Type assertion needed due to Supabase type inference limitations with insert operations
    // The Database type is correctly defined, but TypeScript struggles with insert().select().single() chain
    // This is a known issue with Supabase's type system when using complex query chains
    const { data: transaction, error: transactionError } = await (supabase
      .from('transactions') as any)
      .insert(transactionData)
      .select()
      .single();

    if (transactionError || !transaction) {
      console.error('Failed to create transaction:', transactionError);
      return NextResponse.json(
        { error: 'Failed to create transaction' },
        { status: 500 }
      );
    }

    // Type assertion: transaction is guaranteed to exist after the check above
    const typedTransaction = transaction as Transaction;
    const transactionId = typedTransaction.id;

    // 5. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: selectedPackage.name,
              description: selectedPackage.description,
            },
            unit_amount: selectedPackage.price,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/success?session_id={CHECKOUT_SESSION_ID}&transaction_id=${transactionId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/cancel`,
      customer_email: user.email,
      client_reference_id: user.id,
      metadata: {
        user_id: user.id,
        transaction_id: transactionId,
        credits: selectedPackage.credits.toString(),
        package_type: packageType
      }
    });

    // 6. Update transaction with Stripe session ID
    // Type assertion needed for same reason as insert above
    await (supabase
      .from('transactions') as any)
      .update({
        payment_id: session.id,
        metadata: {
          ...typedTransaction.metadata,
          stripe_session_id: session.id
        }
      })
      .eq('id', transactionId);

    // 7. Return checkout URL
    return NextResponse.json({
      success: true,
      checkout_url: session.url,
      session_id: session.id,
      transaction_id: transactionId
    });

  } catch (error: any) {
    console.error('Payment session creation error:', error);
    
    return NextResponse.json(
      { error: error.message || 'Failed to create payment session' },
      { status: 500 }
    );
  }
}

// GET method to retrieve available packages
export async function GET() {
  return NextResponse.json({
    packages: CREDIT_PACKAGES
  });
}

