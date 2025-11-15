import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'checkout.session.expired':
        await handleCheckoutExpired(event.data.object as Stripe.Checkout.Session);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  try {
    const userId = session.metadata?.user_id;
    const transactionId = session.metadata?.transaction_id;
    const credits = parseInt(session.metadata?.credits || '0');

    if (!userId || !transactionId || !credits) {
      console.error('Missing metadata in checkout session');
      return;
    }

    // Update transaction status
    await (supabase
      .from('transactions') as any)
      .update({
        status: 'completed',
        processed_at: new Date().toISOString(),
        metadata: {
          stripe_payment_intent: session.payment_intent,
          stripe_customer: session.customer
        }
      } as any)
      .eq('id', transactionId);

    // Add credits to user
    await (supabase.rpc as any)('add_user_credits', {
      p_user_id: userId,
      p_credits: credits,
      p_description: `Purchase completed - ${credits} credits`
    });

    console.log(`✅ Payment successful: ${credits} credits added to user ${userId}`);

    // Optional: Send confirmation email
    // await sendPurchaseConfirmationEmail(userId, credits);

  } catch (error) {
    console.error('Error handling checkout completed:', error);
  }
}

async function handleCheckoutExpired(session: Stripe.Checkout.Session) {
  try {
    const transactionId = session.metadata?.transaction_id;

    if (!transactionId) {
      return;
    }

    // Update transaction status
    await ((supabase as any)
      .from('transactions')
      .update({
        status: 'cancelled'
      } as any)
      .eq('id', transactionId));

    console.log(`❌ Checkout expired for transaction ${transactionId}`);

  } catch (error) {
    console.error('Error handling checkout expired:', error);
  }
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  try {
    // Find transaction by payment intent ID
    const { data: transaction } = await (supabase
      .from('transactions')
      .select('id, user_id')
      .eq('payment_id', paymentIntent.id)
      .single() as any);

    if (!transaction) {
      return;
    }

    // Update transaction status
    await ((supabase as any)
      .from('transactions')
      .update({
        status: 'failed',
        metadata: {
          failure_reason: paymentIntent.last_payment_error?.message || 'Payment failed'
        }
      } as any)
      .eq('id', transaction.id));

    console.log(`❌ Payment failed for transaction ${transaction.id}`);

  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
}

