'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Shield, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

const Footer = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Auth check error:', error);
          setIsAuthenticated(false);
        } else {
          setIsAuthenticated(!!session);
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  const handleAIGeneratorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isAuthenticated) {
      router.push('/create');
    } else {
      router.push('/auth/login?redirectTo=/create');
    }
  };

  const [footerContent, setFooterContent] = useState({
    description: "Smut Story Finder is a top AI-driven platform for generating custom smut stories. Create personalized, stories instantly based on your specific desires. Experience tailored AI smut story creation.",
    copyright: "© 2024 SmutStoryFinder.ai. All rights reserved.",
    disclaimer: "🔞 this is demo contnet.",
    footerNote: "SmutStoryFinder.ai uses advanced AI technology to generate fictional adult content. All stories are works of fiction and any resemblance to real persons is purely coincidental."
  });

  useEffect(() => {
    const fetchFooterContent = async () => {
      try {
        const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.content?.footer) {
            setFooterContent(prev => ({
              ...prev,
              ...data.content.footer
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching footer content:', error);
        // Use default content on error
      }
    };
    fetchFooterContent();
    
    // Listen for content updates
    const handleContentUpdate = () => {
      fetchFooterContent();
    };
    window.addEventListener('contentUpdated', handleContentUpdate);
    
    return () => {
      window.removeEventListener('contentUpdated', handleContentUpdate);
    };
  }, []);

  return (
    <footer className="bg-gray-900 text-white py-20 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <img 
                src="/imgi_5_white-logo.webp" 
                alt="SmutStoryFinder.ai Logo" 
                className="h-24 w-auto"
              />
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              {footerContent.description}
            </p>
            <div className="text-sm text-gray-500">
              <p className="mb-2">{footerContent.disclaimer}</p>
              <p>{footerContent.copyright}</p>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-purple-300">Features</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/create" onClick={handleAIGeneratorClick} className="hover:text-white transition-colors">AI Story Generator</Link></li>
              <li><Link href="/explore" className="hover:text-white transition-colors">Browse Stories</Link></li>
              <li><Link href="/explore" className="hover:text-white transition-colors">Genre Categories</Link></li>
              <li><Link href="/library" className="hover:text-white transition-colors">Saved Favorites</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-purple-300">Support</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/privacy" className="hover:text-white transition-colors flex items-center"><Shield className="h-4 w-4 mr-2" />Privacy Policy</Link></li>
              <li><Link href="/community" className="hover:text-white transition-colors flex items-center"><Users className="h-4 w-4 mr-2" />Community Guidelines</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors flex items-center"><Mail className="h-4 w-4 mr-2" />Contact Us</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500">
          <p className="text-sm">
            {footerContent.footerNote}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
