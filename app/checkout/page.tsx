'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  CreditCard,
  Lock,
  CheckCircle,
  X,
  Loader,
  Building2,
  DollarSign,
  Shield,
  ArrowLeft,
  Home,
  Check,
  AlertCircle
} from 'lucide-react';
import { PaymentManager } from '@/lib/payment';
import { AuthManager } from '@/lib/auth';

const Checkout = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Get plan from URL params or default to plus
  const planId = searchParams.get('plan') || 'plus';
  const billingType = searchParams.get('billing') || 'monthly';
  const planDetails = useMemo(() => {
    const pricing = PaymentManager.getPlanPricing(planId);
    if (!pricing) return null;

    // Return annual pricing if billing is annual, otherwise monthly
    return billingType === 'annual' ? pricing.annual : pricing.monthly;
  }, [planId, billingType]);

  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: '',
    email: ''
  });

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const currentUser = AuthManager.getCurrentUser();
    setUser(currentUser);

    if (!planDetails) {
      router.push('/account?tab=subscription');
    }
  }, [planDetails, router]);

  const handlePayment = async () => {
    if (!user) {
      router.push('/auth?mode=signin');
      return;
    }

    if (!acceptTerms) {
      alert('Please accept the terms and conditions to continue.');
      return;
    }

    setIsProcessing(true);
    setStep('processing');

    try {
      // Demo mode - simulate all payment methods
      if (paymentMethod === 'stripe') {
        // Simulate Stripe payment
        console.log('Processing Stripe payment in demo mode');
      } else if (paymentMethod === 'paypal') {
        // Simulate PayPal payment
        console.log('Processing PayPal payment in demo mode');
      }

      // Simulate payment processing delay
      setTimeout(() => {
        setStep('success');
        setTimeout(() => {
          router.push(`/payment/success?session_id=demo_${Date.now()}`);
        }, 2000);
      }, 3000);

    } catch (error) {
      console.error('Payment failed:', error);
      setStep('form');
      setIsProcessing(false);
    }
  };

  const handlePayPalSuccess = (details: any) => {
    console.log('PayPal payment successful:', details);
    setStep('success');
    setTimeout(() => {
      router.push(`/payment/success?payment_id=${details.id}`);
    }, 2000);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  useEffect(() => {
    // Initialize PayPal button if PayPal is selected
    if (paymentMethod === 'paypal' && planDetails) {
      // In demo mode, just show a message
      const container = document.getElementById('paypal-button-container');
      if (container) {
        container.innerHTML = `
          <div class="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p class="text-blue-800 dark:text-blue-200 font-medium">PayPal Demo Mode</p>
            <p class="text-sm text-blue-600 dark:text-blue-300 mt-1">
              Click "Pay $${planDetails.amount || '4.99'}" to simulate PayPal payment
            </p>
          </div>
        `;
      }
    }
  }, [paymentMethod, planDetails?.amount]);

  if (!planDetails || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header with Logo and Navigation */}
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-slate-900/95 dark:border-slate-800 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {/* Logo */}
              <Link href="/" className="flex items-center cursor-pointer">
                <Image
                  src="/header-logo.webp"
                  alt="SmutStoryFinder.ai Logo"
                  width={200}
                  height={50}
                  className="h-12 w-auto"
                />
              </Link>

              {/* Breadcrumb */}
              <nav className="hidden md:flex items-center text-sm text-gray-600 dark:text-gray-300">
                <Link href="/" className="hover:text-purple-600 flex items-center gap-1">
                  <Home className="h-4 w-4" />
                  Home
                </Link>
                <span className="mx-2">/</span>
                <Link href="/account" className="hover:text-purple-600">
                  Account
                </Link>
                <span className="mx-2">/</span>
                <span className="text-gray-900 dark:text-white font-medium">Checkout</span>
              </nav>
            </div>

            {/* Security Badge */}
            <div className="flex items-center gap-2 text-sm text-green-600">
              <Shield className="h-4 w-4" />
              <span className="hidden md:inline">Secure Checkout</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Back Button */}
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => router.push('/account?tab=subscription')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Subscription
            </Button>
          </div>

          {/* Main Checkout Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Summary - Left Side */}
            <div className="lg:col-span-1 order-2 lg:order-1">
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg sticky top-24">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Plan Details */}
                  <div className="flex items-start justify-between py-4 border-b">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg capitalize">
                        {planId === 'plus' ? 'SmutFinder Plus' : 'SmutFinder Premium'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                        {billingType === 'annual' ? 'Annual subscription' : 'Monthly subscription'}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {planDetails?.credits} credits/{billingType === 'annual' ? 'year' : 'month'}
                      </Badge>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-purple-600">
                        ${planDetails?.amount}
                      </div>
                      <div className="text-sm text-gray-500">per {billingType === 'annual' ? 'year' : 'month'}</div>
                    </div>
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>${planDetails?.amount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax</span>
                      <span className="text-green-600">$0.00</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg pt-3 border-t border-dashed">
                      <span>Total</span>
                      <span className="text-purple-600">${planDetails?.amount}</span>
                    </div>
                  </div>

                  {/* What's Included */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4">
                    <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-3 flex items-center gap-2">
                      <Check className="h-4 w-4" />
                      What's Included:
                    </h4>
                    <ul className="text-sm text-purple-700 dark:text-purple-300 space-y-1">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3" />
                        {planDetails?.credits} credits per {billingType === 'annual' ? 'year' : 'month'}
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3" />
                        Unlimited story generation
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3" />
                        AI story enhancement
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3" />
                        Premium features access
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3" />
                        Priority customer support
                      </li>
                    </ul>
                  </div>

                  {/* Security Badges */}
                  <div className="space-y-3 pt-4 border-t border-dashed">
                    <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        SSL Encrypted
                      </div>
                      <div className="flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        PCI Compliant
                      </div>
                    </div>
                    <div className="text-center text-xs text-gray-400">
                      Powered by Stripe • 256-bit encryption
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Section - Right Side */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              <div className="space-y-6">
                {/* Payment Method Selection */}
                <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Choose Payment Method
                    </CardTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Select your preferred payment method. All transactions are secure.
                    </p>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={paymentMethod} onValueChange={(value: 'stripe' | 'paypal') => setPaymentMethod(value)}>
                      <div className="space-y-4">
                        {/* Stripe */}
                        <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:border-purple-300 cursor-pointer transition-colors">
                          <RadioGroupItem value="stripe" id="stripe" />
                          <label htmlFor="stripe" className="flex items-center gap-3 cursor-pointer flex-1">
                            <CreditCard className="h-6 w-6 text-blue-600" />
                            <div className="flex-1">
                              <div className="font-medium">Credit/Debit Card</div>
                              <div className="text-sm text-gray-500">
                                Visa, Mastercard, American Express
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-medium">Visa</div>
                              <div className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded font-medium">MC</div>
                              <div className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-medium">Amex</div>
                            </div>
                          </label>
                        </div>

                        {/* PayPal */}
                        <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:border-blue-300 cursor-pointer transition-colors">
                          <RadioGroupItem value="paypal" id="paypal" />
                          <label htmlFor="paypal" className="flex items-center gap-3 cursor-pointer flex-1">
                            <Building2 className="h-6 w-6 text-blue-600" />
                            <div className="flex-1">
                              <div className="font-medium">PayPal</div>
                              <div className="text-sm text-gray-500">
                                Pay with your PayPal account or card
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              Recommended
                            </Badge>
                          </label>
                        </div>
                      </div>
                    </RadioGroup>
                  </CardContent>
                </Card>

                {/* Payment Form - Only show for Stripe */}
                {paymentMethod === 'stripe' && (
                  <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lock className="h-5 w-5 text-green-600" />
                        Card Details
                      </CardTitle>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Your payment information is encrypted and secure.
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="your@email.com"
                            value={cardDetails.email}
                            onChange={(e) => setCardDetails({...cardDetails, email: e.target.value})}
                            className="mt-1"
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="name">Cardholder Name</Label>
                          <Input
                            id="name"
                            placeholder="John Doe"
                            value={cardDetails.name}
                            onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                            className="mt-1"
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="card">Card Number</Label>
                          <Input
                            id="card"
                            placeholder="1234 5678 9012 3456"
                            value={cardDetails.number}
                            onChange={(e) => setCardDetails({...cardDetails, number: formatCardNumber(e.target.value)})}
                            className="mt-1"
                            maxLength={19}
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="expiry">Expiry Date</Label>
                            <Input
                              id="expiry"
                              placeholder="MM/YY"
                              value={cardDetails.expiry}
                              onChange={(e) => setCardDetails({...cardDetails, expiry: formatExpiry(e.target.value)})}
                              className="mt-1"
                              maxLength={5}
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="cvc">CVC</Label>
                            <Input
                              id="cvc"
                              placeholder="123"
                              value={cardDetails.cvc}
                              onChange={(e) => setCardDetails({...cardDetails, cvc: e.target.value.replace(/[^0-9]/g, '')})}
                              className="mt-1"
                              maxLength={4}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* PayPal Button Container */}
                {paymentMethod === 'paypal' && (
                  <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                    <CardHeader>
                      <CardTitle>Complete Payment with PayPal</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div id="paypal-button-container" className="min-h-[200px] flex items-center justify-center">
                        <Loader className="h-8 w-8 animate-spin" />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Terms and Conditions */}
                <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-orange-200">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="terms"
                        checked={acceptTerms}
                        onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label htmlFor="terms" className="text-sm font-medium cursor-pointer">
                          I agree to the Terms of Service and Privacy Policy
                        </Label>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                          By completing this purchase, you agree to our{' '}
                          <a href="#" className="text-purple-600 hover:text-purple-800 underline">Terms of Service</a>
                          {' '}and{' '}
                          <a href="#" className="text-purple-600 hover:text-purple-800 underline">Privacy Policy</a>
                          . Your subscription will automatically renew each {billingType === 'annual' ? 'year' : 'month'} unless cancelled.
                          You can cancel anytime from your account settings. All sales are final.
                        </p>
                      </div>
                    </div>

                    {!acceptTerms && (
                      <div className="flex items-center gap-2 mt-3 text-orange-600 bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                        <AlertCircle className="h-4 w-4 flex-shrink-0" />
                        <p className="text-sm">
                          Please accept the terms and conditions to continue with your purchase.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Payment Button */}
                <div className="flex justify-end">
                  {(paymentMethod === 'stripe' || paymentMethod === 'paypal') && (
                    <Button
                      onClick={handlePayment}
                      disabled={
                        isProcessing ||
                        !acceptTerms ||
                        (paymentMethod === 'stripe' && (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvc || !cardDetails.name || !cardDetails.email))
                      }
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-4 px-8 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
                    >
                      {isProcessing ? (
                        <>
                          <Loader className="mr-3 h-5 w-5 animate-spin" />
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <Lock className="mr-3 h-5 w-5" />
                          Complete Purchase - ${planDetails?.amount}
                        </>
                      )}
                    </Button>
                  )}
                </div>

                {/* Trust Badges */}
                <div className="flex items-center justify-center gap-6 pt-6 border-t">
                  <div className="text-center">
                    <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-xs text-gray-600 dark:text-gray-300">SSL Secured</div>
                  </div>
                  <div className="text-center">
                    <Lock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-xs text-gray-600 dark:text-gray-300">PCI Compliant</div>
                  </div>
                  <div className="text-center">
                    <CheckCircle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-xs text-gray-600 dark:text-gray-300">Money Back Guarantee</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Notice */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-t border-yellow-200 dark:border-yellow-600">
        <div className="container mx-auto px-4 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start gap-3">
              <div className="text-yellow-600 dark:text-yellow-400 mt-0.5">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="text-yellow-800 dark:text-yellow-200 font-medium">Demo Mode Active</h3>
                <p className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
                  This is a demonstration checkout. No real payments are processed.
                  All payment methods (Stripe, PayPal) are simulated for testing purposes.
                  In production, add your payment gateway API keys to enable real transactions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
