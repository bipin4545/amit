'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EmailVerifiedPage() {
  const router = useRouter();

  useEffect(() => {
    // Auto redirect to dashboard after 3 seconds
    const timer = setTimeout(() => {
      router.push('/dashboard');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        {/* Success Icon */}
        <div className="mb-6">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <svg 
              className="w-10 h-10 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Email Verified! 🎉
        </h1>
        
        <p className="text-gray-600 mb-8">
          Your email has been successfully verified. You can now access all features of Story AI Finder Hub!
        </p>

        {/* Auto-redirect info */}
        <div className="mb-6">
          <p className="text-sm text-gray-500 mb-4">
            Redirecting to dashboard in 3 seconds...
          </p>
          
          {/* Loading spinner */}
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        </div>

        {/* Manual navigation */}
        <div className="space-y-3">
          <Link 
            href="/dashboard"
            className="block w-full bg-indigo-600 text-white py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Go to Dashboard
          </Link>
          
          <Link 
            href="/create"
            className="block w-full bg-white text-indigo-600 py-3 px-6 rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 transition-colors font-medium"
          >
            Create Your First Story
          </Link>
        </div>

        {/* Additional info */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            You've received <span className="font-bold text-indigo-600">10 free credits</span> to start generating amazing stories!
          </p>
        </div>
      </div>
    </div>
  );
}

