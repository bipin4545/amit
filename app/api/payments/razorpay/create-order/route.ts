import { NextRequest, NextResponse } from 'next/server';

// In production, use Razorpay SDK
// import Razorpay from 'razorpay';

export async function POST(request: NextRequest) {
  try {
    const { planId, amount, userId } = await request.json();

    if (!planId || !amount || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // For demo purposes, create a mock order
    // In production, use Razorpay SDK:
    // const razorpay = new Razorpay({
    //   key_id: process.env.RAZORPAY_KEY_ID,
    //   key_secret: process.env.RAZORPAY_KEY_SECRET,
    // });
    //
    // const order = await razorpay.orders.create({
    //   amount: amount, // amount in paisa
    //   currency: 'INR',
    //   receipt: `order_${Date.now()}`,
    //   notes: {
    //     userId,
    //     planId,
    //   },
    // });

    // Mock order for demo
    const mockOrder = {
      id: `order_${Date.now()}`,
      amount: amount,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      status: 'created',
    };

    return NextResponse.json(mockOrder);

  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment order' },
      { status: 500 }
    );
  }
}
