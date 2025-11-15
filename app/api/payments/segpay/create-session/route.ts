import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// SegPay API Configuration
const SEGPAY_API_URL = process.env.SEGPAY_API_URL || 'https://secure.segpay.com/api/v2';
const SEGPAY_API_KEY = process.env.SEGPAY_API_KEY;
const SEGPAY_SECRET_KEY = process.env.SEGPAY_SECRET_KEY;

export async function POST(request: NextRequest) {
  try {
    const { planId, amount, userId, userEmail } = await request.json();

    if (!planId || !amount || !userId || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: planId, amount, userId, userEmail' },
        { status: 400 }
      );
    }

    // Validate amount
    if (amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    // Check SegPay credentials
    if (!SEGPAY_API_KEY || !SEGPAY_SECRET_KEY) {
      console.log('SegPay credentials not configured, providing demo payment URL');
      return NextResponse.json({
        paymentUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?demo=true&plan=${planId}&amount=${amount}&user=${userId}`,
        demo: true,
        amount,
        planId,
        userId,
        userEmail
      });
    }

    try {
      // Create SegPay payment session
      const response = await fetch(`${SEGPAY_API_URL}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SEGPAY_API_KEY}`,
          'X-SegPay-Secret': SEGPAY_SECRET_KEY
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency: 'USD',
          description: `SmutFinder ${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`,
          customer_email: userEmail,
          customer_id: userId,
          success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
          cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/cancel`,
          metadata: {
            planId,
            userId,
            amount
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn('SegPay API not available, falling back to demo mode:', response.status, errorText);

        // Fallback to demo mode if SegPay API fails
        return NextResponse.json({
          paymentUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?demo=true&plan=${planId}&amount=${amount}&user=${userId}`,
          demo: true,
          amount,
          planId,
          userId,
          userEmail
        });
      }

      const sessionData = await response.json();

      return NextResponse.json({
        paymentUrl: sessionData.payment_url || sessionData.url || `https://secure.segpay.com/payment?session=${sessionData.id}`,
        amount,
        planId,
        userId,
        userEmail
      });

    } catch (apiError) {
      console.warn('SegPay API call failed, falling back to demo mode:', apiError);

      // Fallback to demo mode if API call fails
      return NextResponse.json({
        paymentUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?demo=true&plan=${planId}&amount=${amount}&user=${userId}`,
        demo: true,
        amount,
        planId,
        userId,
        userEmail
      });
    }

  } catch (error: any) {
    console.error('SegPay session creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
