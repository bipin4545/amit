'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { RefreshCw } from 'lucide-react';

// Create a dynamic component that only renders on client
const UsersPageClient = dynamic(() => import('./UsersPageClient'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-20">
      <div className="flex items-center gap-2">
        <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
        <span className="text-gray-600">Loading users...</span>
      </div>
    </div>
  )
});

export default function UsersPage() {
  return <UsersPageClient />;
}
