'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { XCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const PaymentCancel = () => {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <XCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Payment Cancelled</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            No worries! Your payment was cancelled and you haven't been charged.
          </p>

          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              You can upgrade your plan anytime from your account settings.
              All your current features and credits remain unchanged.
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => router.push('/account?tab=subscription')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Subscription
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
};

export default PaymentCancel;
