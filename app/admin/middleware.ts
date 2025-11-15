import { NextRequest, NextResponse } from 'next/server';
import React from 'react';

// Admin authentication middleware - DISABLED
// Authentication has been removed from admin dashboard
export async function requireAdminAuth() {
  // Always allow access - no authentication required
  return true;
}

// Admin route protection for app router - DISABLED
export function withAdminAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AdminUnprotectedRoute(props: P) {
    // Always allow access - no authentication required
    return React.createElement(Component, props);
  };
}

// Middleware for API routes - DISABLED
export async function adminApiAuth(request: NextRequest) {
  // Always allow access - no authentication required for admin API routes
  return true;
}
