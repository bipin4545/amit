'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  CreditCard,
  Lock,
  CheckCircle,
  X,
  Loader,
  DollarSign,
  Shield,
  ArrowLeft,
  Home,
  Check,
  AlertCircle
} from 'lucide-react';
import { PaymentManager } from '@/lib/payment';
import { AuthManager } from '@/lib/auth';

// Main Checkout component that uses useSearchParams
function Checkout() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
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

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await AuthManager.getCurrentUser();
      setUser(currentUser);
    };

    loadUser();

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
      // Process payment with SegPay
      console.log('Processing SegPay payment for plan:', planId);

      // The SegPay button will handle the payment process
      // This is just for logging - actual payment handled by SegPay SDK
      setIsProcessing(true);
      setStep('processing');

      // Payment completion will be handled by handleSegPaySuccess callback
      // No need for timeout simulation since SegPay handles the flow

    } catch (error) {
      console.error('Payment failed:', error);
      setStep('form');
      setIsProcessing(false);
    }
  };

  const handleSegPaySuccess = (details: any) => {
    console.log('SegPay payment successful:', details);
    setStep('success');
    setTimeout(() => {
      router.push(`/payment/success?payment_id=${details.transactionId}`);
    }, 2000);
  };

  useEffect(() => {
    // Initialize SegPay button
    if (planDetails && user) {
      console.log('💳 Initializing SegPay button with user:', { id: user.id, email: user.email, planId, amount: planDetails.amount });
      // Load SegPay SDK and create payment button
      PaymentManager.renderSegPayButton('segpay-button-container', planId, planDetails.amount, user.id, user.email || '', handleSegPaySuccess);
    }
  }, [planDetails?.amount, user, planId]);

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

      <div className="container mx-auto px-4 py-4">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <div className="mb-4">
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
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Order Summary - Left Side */}
            <div className="flex-1 order-2 lg:order-1">
              <Card className="bg-white/80 backdrop-blur-sm shadow-lg sticky top-24 h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <CreditCard className="h-5 w-5" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  {/* Plan Details */}
                  <div className="flex items-start justify-between py-3 border-b">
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
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-3">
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
                      Powered by SegPay • 256-bit encryption
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Section - Right Side */}
            <div className="flex-1 order-1 lg:order-2">
              <div className="space-y-3 h-full flex flex-col">
                {/* Payment Completion Section */}
                <Card className="bg-white/80 backdrop-blur-sm shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg text-center">Complete Your Payment</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* SegPay Button Container */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-xl p-4 border border-green-200 dark:border-green-800">
                      <div className="text-center mb-3">
                        <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">SegPay Payment</h3>
                        <p className="text-sm text-green-600 dark:text-green-300">Secure processing for adult content</p>
                      </div>
                      <div id="segpay-button-container" className="min-h-[100px] flex items-center justify-center">
                        <Loader className="h-7 w-7 animate-spin" />
                      </div>
                    </div>

                    {/* Terms & Payment in one compact section */}
                    <div className="space-y-4">
                      {/* Terms Checkbox */}
                      <div className="flex items-start gap-3 p-3 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-200 dark:border-orange-800">
                        <Checkbox
                          id="terms"
                          checked={acceptTerms}
                          onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <Label htmlFor="terms" className="text-sm font-medium cursor-pointer text-orange-800 dark:text-orange-200">
                            Accept Terms & Conditions
                          </Label>
                          <p className="text-xs text-orange-700 dark:text-orange-300 mt-1 leading-relaxed">
                            By purchasing, you agree to our{' '}
                            <a href="#" className="underline hover:text-orange-900">Terms of Service</a>
                            {' '}and{' '}
                            <a href="#" className="underline hover:text-orange-900">Privacy Policy</a>
                            . Auto-renewal applies.
                          </p>
                        </div>
                      </div>

                      {!acceptTerms && (
                        <div className="flex items-center gap-2 text-orange-600 bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg border border-orange-200">
                          <AlertCircle className="h-4 w-4 flex-shrink-0" />
                          <p className="text-sm">Please accept terms to continue</p>
                        </div>
                      )}

                      {/* Payment Button */}
                      <Button
                        onClick={handlePayment}
                        disabled={isProcessing || !acceptTerms}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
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
                    </div>

                    {/* Security Footer */}
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-center gap-8 text-xs text-gray-500">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-green-600" />
                          <span>SSL Secured</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock className="h-4 w-4 text-blue-600" />
                          <span>PCI Compliant</span>
                        </div>
                      </div>
                      <p className="text-center text-xs text-gray-400 mt-2">
                        Powered by SegPay • 256-bit encryption
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-purple-100 dark:from-gray-900 dark:via-purple-900/30 dark:to-gray-800 p-4">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
    </div>}>
      <Checkout />
    </Suspense>
  );
}
