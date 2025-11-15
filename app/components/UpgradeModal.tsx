'use client';

import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Crown, Zap, X, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SUBSCRIPTION_PLANS } from '@/lib/credit-system';

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan?: string;
  limitType?: 'daily' | 'monthly';
  currentCount?: number;
  limit?: number;
}

export default function UpgradeModal({
  open,
  onOpenChange,
  currentPlan = 'free',
  limitType = 'daily',
  currentCount = 0,
  limit = 2
}: UpgradeModalProps) {
  const router = useRouter();

  const plusPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'plus');
  const premiumPlan = SUBSCRIPTION_PLANS.find(p => p.id === 'premium');

  const handleUpgrade = (planId: string) => {
    onOpenChange(false);
    router.push(`/checkout?plan=${planId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Crown className="h-6 w-6 text-purple-600" />
            Upgrade to Continue Creating Stories
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            {limitType === 'daily' 
              ? `You've reached your daily limit of ${limit} stories. Upgrade to create more stories!`
              : `You've reached your monthly limit of ${limit} stories. Upgrade to create more stories!`
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Status */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Current Plan</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">{currentPlan}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {limitType === 'daily' ? 'Stories Today' : 'Stories This Month'}
                </p>
                <p className="text-lg font-semibold text-purple-600 dark:text-purple-300">
                  {currentCount} / {limit}
                </p>
              </div>
            </div>
          </div>

          {/* Plus Plan */}
          {plusPlan && (
            <div className="border-2 border-purple-200 dark:border-purple-600 rounded-lg p-5 bg-white dark:bg-slate-800 hover:border-purple-300 dark:hover:border-purple-500 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-purple-600" />
                  <span className="text-xl font-bold text-gray-900 dark:text-white">Plus Plan</span>
                  <span className="px-2 py-1 text-xs font-semibold bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded">
                    RECOMMENDED
                  </span>
                </div>
                <span className="text-2xl font-bold text-purple-600 dark:text-purple-300">${plusPlan.price}/month</span>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span><strong>50 stories per month</strong> (vs {limit} {limitType === 'daily' ? 'per day' : 'per month'})</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>{plusPlan.credits} credits per month</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Unlimited AI enhancements</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Priority support</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Custom characters</span>
                </div>
              </div>

              <Button 
                size="lg" 
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                onClick={() => handleUpgrade('plus')}
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Plus - ${plusPlan.price}/month
              </Button>
            </div>
          )}

          {/* Premium Plan */}
          {premiumPlan && (
            <div className="border-2 border-pink-200 dark:border-pink-600 rounded-lg p-5 bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 hover:border-pink-300 dark:hover:border-pink-500 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-pink-600" />
                  <span className="text-xl font-bold text-gray-900 dark:text-white">Premium Plan</span>
                  <span className="px-2 py-1 text-xs font-semibold bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 rounded">
                    BEST VALUE
                  </span>
                </div>
                <span className="text-2xl font-bold text-pink-600 dark:text-pink-300">${premiumPlan.price}/month</span>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span><strong>150 stories per month</strong> (3x more than Plus!)</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>{premiumPlan.credits} credits per month</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Everything in Plus</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Advanced AI features</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Export stories</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>VIP support & Beta access</span>
                </div>
              </div>

              <Button 
                size="lg" 
                className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                onClick={() => handleUpgrade('premium')}
              >
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Premium - ${premiumPlan.price}/month
              </Button>
            </div>
          )}

          {/* Close Button */}
          <div className="pt-4 border-t dark:border-slate-600">
            <Button 
              variant="outline" 
              className="w-full dark:border-slate-600 dark:text-white"
              onClick={() => onOpenChange(false)}
            >
              Maybe Later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

