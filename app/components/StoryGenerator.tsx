'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wand2, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

const StoryGenerator = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [mounted, setMounted] = useState(false);

  // Set mounted when component mounts (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check authentication status (only on client-side)
  useEffect(() => {
    if (!mounted) return;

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
  }, [mounted]);

  const [content, setContent] = useState({
    title: "AI Story Generator",
    description: "Tell us what you're in the mood for, and our AI will craft a personalized story just for you.",
    cardTitle: "Premium Story Generator",
    cardDescription: "Create personalized, high-quality adult stories with advanced AI",
    whatYouGetTitle: "✨ What You Get:",
    whatYouGet: [
      "Personalized character creation",
      "Custom plot development",
      "Multiple genre options",
      "Adjustable content intensity",
      "Professional writing quality"
    ],
    perfectForTitle: "🎯 Perfect For:",
    perfectFor: [
      "Personal entertainment",
      "Creative inspiration",
      "Exploring fantasies safely",
      "Gift for partners",
      "Content creation"
    ],
    buttonText: "Start Creating Your Story",
    footerText: "🔒 100% Private & Secure • No Account Required to Start"
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.content?.storyGenerator) {
            setContent(prev => ({
              ...prev,
              ...data.content.storyGenerator,
              whatYouGet: data.content.storyGenerator.whatYouGet || prev.whatYouGet,
              perfectFor: data.content.storyGenerator.perfectFor || prev.perfectFor
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching story generator content:', error);
      }
    };
    fetchContent();
    
    const handleContentUpdate = () => fetchContent();
    window.addEventListener('contentUpdated', handleContentUpdate);
    return () => window.removeEventListener('contentUpdated', handleContentUpdate);
  }, []);

  return (
    <section className="py-16 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-900 transition-colors duration-200">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {content.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-lg">
              {content.description}
            </p>
          </div>

          <Card className="mb-8 bg-white dark:bg-gray-800 border-2 border-gradient-to-r from-pink-200 to-purple-200 dark:border-gray-700">
            <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-gray-700 dark:to-gray-700">
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <Crown className="h-6 w-6 text-yellow-500" />
                {content.cardTitle}
              </CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {content.cardDescription}
              </p>
            </CardHeader>
            <CardContent className="space-y-6 p-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 p-6 rounded-xl">
                  <h3 className="font-bold text-lg mb-3 text-pink-600 dark:text-pink-400">{content.whatYouGetTitle}</h3>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    {content.whatYouGet.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-gray-700 dark:to-gray-700 p-6 rounded-xl">
                  <h3 className="font-bold text-lg mb-3 text-purple-600 dark:text-purple-400">{content.perfectForTitle}</h3>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    {content.perfectFor.map((item, index) => (
                      <li key={index}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="text-center pt-6">
                <Button 
                  onClick={() => {
                    // While checking auth, default to login redirect
                    if (!mounted || isAuthenticated === null) {
                      router.push('/auth/login?redirectTo=/create');
                    } else if (isAuthenticated) {
                      router.push('/create');
                    } else {
                      router.push('/auth/login?redirectTo=/create');
                    }
                  }}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  size="lg"
                >
                  <Wand2 className="mr-3 h-5 w-5" />
                  {content.buttonText}
                </Button>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                  {content.footerText}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default StoryGenerator;
