'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Users, FileText, TrendingUp, Activity, RefreshCw, DollarSign } from 'lucide-react';

// Create a dynamic component that only renders on client
const AdminDashboardClient = dynamic(() => import('./AdminDashboardClient'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-20">
      <div className="flex items-center gap-2">
        <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
        <span className="text-gray-600">Loading dashboard...</span>
      </div>
    </div>
  )
});

export default function AdminDashboard() {
  return <AdminDashboardClient />;
}
