'use client';

import React from 'react';
import AdminLayoutComponent from './AdminLayout';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // No authentication checks - allow direct access to admin dashboard
  return <AdminLayoutComponent>{children}</AdminLayoutComponent>;
}
