'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PaymentManager } from '@/lib/payment';
import { CreditManager } from '@/lib/credit-system';

// Main PaymentSuccess component that uses useSearchParams
function PaymentSuccess() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [planDetails, setPlanDetails] = useState<any>(null);

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      const sessionId = searchParams.get('session_id');
      const demo = searchParams.get('demo');
      const planParam = searchParams.get('plan');
      const amountParam = searchParams.get('amount');
      const userParam = searchParams.get('user');

      // Handle demo payment
      if (demo === 'true' && planParam && amountParam) {
        console.log('Processing demo payment for plan:', planParam);

        // Extract plan details
        const planId = planParam;
        const planPricing = PaymentManager.getPlanPricing(planId);

        setPlanDetails({
          name: planId === 'plus' ? 'SmutFinder Plus' : 'SmutFinder Premium',
          ...planPricing
        });

        // Update user's subscription for demo
        CreditManager.setSubscription(planId);

        setStatus('success');
        return;
      }

      // Handle regular payment session
      if (!sessionId) {
        setStatus('error');
        return;
      }

      try {
        // Validate payment session
        const isValid = await PaymentManager.validatePaymentSession(sessionId);

        if (!isValid) {
          setStatus('error');
          return;
        }

        // Extract plan from session ID (demo implementation)
        const planId = sessionId.includes('plus') ? 'plus' : 'premium';
        const planPricing = PaymentManager.getPlanPricing(planId);

        setPlanDetails({
          name: planId === 'plus' ? 'SmutFinder Plus' : 'SmutFinder Premium',
          ...planPricing
        });

        // Update user's subscription
        CreditManager.setSubscription(planId);

        setStatus('success');

      } catch (error) {
        console.error('Payment verification error:', error);
        setStatus('error');
      }
    };

    handlePaymentSuccess();
  }, [searchParams]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Loader className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Verifying Payment</h2>
            <p className="text-gray-600 dark:text-gray-300">
              Please wait while we confirm your payment...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-red-600">Payment Failed</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We couldn't verify your payment. Please try again or contact support.
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/account?tab=subscription')}
                className="w-full"
              >
                Try Again
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
                className="w-full"
              >
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-slate-900 dark:via-purple-900/20 dark:to-slate-800">
      {/* Header with Logo */}
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-slate-900/95 dark:border-slate-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center">
            <Link href="/" className="flex items-center cursor-pointer">
              <Image
                src="/header-logo.webp"
                alt="SmutStoryFinder.ai Logo"
                width={200}
                height={50}
                className="h-12 w-auto"
              />
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Success Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
              <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>

            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
              Thank You for Your Purchase!
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-300 mb-2">
              Welcome to {planDetails?.name}! Your subscription is now active.
            </p>

            <p className="text-lg text-gray-500 dark:text-gray-400">
              You now have access to premium features and enhanced storytelling capabilities.
            </p>
          </div>

          {/* Plan Details Card */}
          <Card className="mb-8 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border-green-200 dark:border-green-600">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-green-800 dark:text-green-200 flex items-center justify-center gap-2">
                <CheckCircle className="h-6 w-6" />
                {planDetails?.name} Activated!
              </CardTitle>
              <p className="text-green-700 dark:text-green-300">
                Your subscription is now live and ready to use
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* What's Included */}
              <div className="bg-white/50 dark:bg-slate-800/50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  What's Included in Your Plan:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">
                        {planDetails?.monthly?.credits || planDetails?.annual?.credits} credits per {planDetails?.monthly ? 'month' : 'year'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">Unlimited story generation</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">AI story enhancement</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">Premium features access</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">Priority customer support</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">Advanced AI tools</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3">
                  🚀 Ready to Start Creating?
                </h4>
                <p className="text-blue-700 dark:text-blue-300 text-sm mb-4">
                  Your premium subscription gives you access to powerful AI storytelling tools.
                  Here are some things you can do right away:
                </p>
                <ul className="text-sm text-blue-600 dark:text-blue-400 space-y-1">
                  <li>• Create unlimited stories with advanced AI enhancement</li>
                  <li>• Access premium story templates and genres</li>
                  <li>• Generate high-quality story covers</li>
                  <li>• Get priority support for any questions</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => router.push('/create')}>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Start Creating Stories</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Use your new premium credits to create amazing stories
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={() => router.push('/dashboard')}>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">View Your Dashboard</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Check your stats, credits, and recent activity
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Footer Actions */}
          <div className="text-center space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => router.push('/dashboard')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8"
              >
                Go to Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/account?tab=subscription')}
                className="px-8"
              >
                Manage Subscription
              </Button>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Need help? Contact our{' '}
              <a href="/contact" className="text-purple-600 hover:text-purple-800 underline">
                support team
              </a>
              {' '}or check our{' '}
              <a href="/help" className="text-purple-600 hover:text-purple-800 underline">
                help center
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <Loader className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Loading...</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Please wait...
          </p>
        </CardContent>
      </Card>
    </div>}>
      <PaymentSuccess />
    </Suspense>
  );
}
