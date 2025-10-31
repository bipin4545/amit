'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wand2, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';

const StoryGenerator = () => {
  const router = useRouter();

  return (
    <section className="py-16 bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              AI Story Generator
            </h2>
            <p className="text-gray-600 text-lg">
              Tell us what you're in the mood for, and our AI will craft a personalized story just for you.
            </p>
          </div>

          <Card className="mb-8 bg-white border-2 border-gradient-to-r from-pink-200 to-purple-200">
            <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-6 w-6 text-yellow-500" />
                Premium Story Generator
              </CardTitle>
              <p className="text-sm text-gray-600">
                Create personalized, high-quality adult stories with advanced AI
              </p>
            </CardHeader>
            <CardContent className="space-y-6 p-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-pink-50 to-purple-50 p-6 rounded-xl">
                  <h3 className="font-bold text-lg mb-3 text-pink-600">✨ What You Get:</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• Personalized character creation</li>
                    <li>• Custom plot development</li>
                    <li>• Multiple genre options</li>
                    <li>• Adjustable content intensity</li>
                    <li>• Professional writing quality</li>
                  </ul>
                </div>
                
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-6 rounded-xl">
                  <h3 className="font-bold text-lg mb-3 text-purple-600">🎯 Perfect For:</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• Personal entertainment</li>
                    <li>• Creative inspiration</li>
                    <li>• Exploring fantasies safely</li>
                    <li>• Gift for partners</li>
                    <li>• Content creation</li>
                  </ul>
                </div>
              </div>

              <div className="text-center pt-6">
                <Button 
                  onClick={() => router.push('/create')}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  size="lg"
                >
                  <Wand2 className="mr-3 h-5 w-5" />
                  Start Creating Your Story
                </Button>
                <p className="text-xs text-gray-500 mt-3">
                  🔒 100% Private & Secure • No Account Required to Start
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
