'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';

const AgeVerificationDialog = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if user has already verified age
    if (typeof window !== 'undefined') {
      const hasVerified = localStorage.getItem('ageVerified');
      if (!hasVerified) {
        setIsOpen(true);
      }
    }
  }, []);

  const handleVerify = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ageVerified', 'true');
    }
    setIsOpen(false);
  };

  const handleExit = () => {
    // Redirect to a safe page or close window
    if (typeof window !== 'undefined') {
      window.location.href = 'https://www.google.com';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Age Verification Required
          </DialogTitle>
        </DialogHeader>
        <div className="text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6 mx-auto">
            <AlertTriangle className="h-10 w-10 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold mb-4">Are you years or older?</h3>
          <p className="text-muted-foreground mb-6">
            🔞 this is demo content.
          </p>
          <div className="flex gap-4">
            <Button
              onClick={handleVerify}
              className="flex-1 bg-purple-600 hover:bg-purple-700"
            >
              Yes, I am 
            </Button>
            <Button
              onClick={handleExit}
              variant="outline"
              className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
            >
              No, Exit Site
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AgeVerificationDialog;
