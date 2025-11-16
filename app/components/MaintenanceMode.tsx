'use client';

import { useEffect, useState } from 'react';
import { Wrench, Clock } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { AuthManager } from '@/lib/auth';
import { supabase } from '@/lib/supabase/client';

export default function MaintenanceMode() {
  const [settings, setSettings] = useState<{ maintenanceMode: boolean; siteName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const checkMaintenanceMode = async () => {
      try {
        // Check if user is admin (admins can bypass maintenance mode)
        const user = await AuthManager.getCurrentUser();
        if (user) {
          // Check if user is admin by fetching profile with authentication
          try {
            // Get the current session for authentication
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError) {
              console.log('Session error in MaintenanceMode:', sessionError.message);
            } else if (session?.access_token) {
              const profileResponse = await fetch('/api/users/profile', {
                headers: {
                  'Authorization': `Bearer ${session.access_token}`,
                  'Content-Type': 'application/json',
                },
              });

              if (profileResponse.ok) {
                const profileData = await profileResponse.json();
                if (profileData.profile?.role === 'admin') {
                  setIsAdmin(true);
                  setLoading(false);
                  return; // Admin can bypass maintenance mode
                }
              } else {
                console.log('Profile fetch failed in MaintenanceMode:', profileResponse.status);
              }
            }
          } catch (error) {
            console.log('Profile check failed in MaintenanceMode, continuing with maintenance check');
          }
        }

        // Check maintenance mode settings (this endpoint should work without auth)
        const response = await fetch('/api/admin/settings/public');
        if (response.ok) {
          const data = await response.json();
          setSettings({
            maintenanceMode: data.maintenanceMode || false,
            siteName: data.siteName || 'Story AI Finder Hub'
          });
        }
      } catch (error) {
        console.error('Error checking maintenance mode:', error);
      } finally {
        setLoading(false);
      }
    };

    checkMaintenanceMode();
    
    // Check every 30 seconds for maintenance mode changes
    const interval = setInterval(checkMaintenanceMode, 30000);
    return () => clearInterval(interval);
  }, [pathname]);

  // Don't show maintenance mode if:
  // 1. Still loading
  // 2. User is admin (admins can bypass)
  // 3. On admin pages (admins need access)
  // 4. Maintenance mode is not enabled
  if (loading || isAdmin || pathname?.startsWith('/admin') || !settings || !settings.maintenanceMode) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 z-[9999] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 md:p-12 text-center">
        {/* Icon */}
        <div className="mb-8">
          <div className="mx-auto w-24 h-24 bg-purple-500/20 rounded-full flex items-center justify-center">
            <Wrench className="w-12 h-12 text-purple-300 animate-pulse" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Under Maintenance
        </h1>

        {/* Site Name */}
        <p className="text-xl text-purple-200 mb-6">
          {settings.siteName || 'Story AI Finder Hub'}
        </p>

        {/* Message */}
        <div className="bg-white/10 rounded-2xl p-6 mb-8">
          <p className="text-lg text-gray-200 leading-relaxed">
            We're currently performing scheduled maintenance to improve your experience.
            <br />
            <span className="text-purple-300 font-semibold">We'll be back shortly!</span>
          </p>
        </div>

        {/* Clock Icon */}
        <div className="flex items-center justify-center gap-2 text-purple-200">
          <Clock className="w-5 h-5" />
          <p className="text-sm">Please check back in a few minutes</p>
        </div>
      </div>
    </div>
  );
}

