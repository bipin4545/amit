'use client';

import React, { useState, useEffect } from 'react';
import { Wand2, Edit, Heart, Share } from 'lucide-react';

const HowItWorks = () => {
  const [content, setContent] = useState({
    title: "How It Works",
    subtitle: "Create your perfect story in just a few simple steps",
    steps: [
    {
      title: "Create Your Preferences",
      description: "Tell us what you're in the mood for - romance type, characters, setting, and spice level."
    },
    {
      title: "AI Generates Your Story",
      description: "Our advanced AI creates a personalized story based on your exact preferences and desires."
    },
    {
      title: "Read & Enjoy",
      description: "Dive into your custom story, edit it, regenerate parts, or create new variations."
    },
    {
      title: "Share & Discover",
      description: "Publish your favorites and discover amazing stories from our community."
    }
    ]
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.content?.howItWorks) {
            setContent(prev => ({
              ...prev,
              ...data.content.howItWorks,
              steps: data.content.howItWorks.steps || prev.steps
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching How It Works content:', error);
        // Use default content on error
      }
    };
    fetchContent();
    
    // Listen for content updates
    const handleContentUpdate = () => {
      fetchContent();
    };
    window.addEventListener('contentUpdated', handleContentUpdate);
    
    return () => {
      window.removeEventListener('contentUpdated', handleContentUpdate);
    };
  }, []);

  const icons = [
    <Wand2 className="h-12 w-12 text-orange-500" />,
    <Edit className="h-12 w-12 text-blue-500" />,
    <Heart className="h-12 w-12 text-red-500" />,
    <Share className="h-12 w-12 text-green-500" />
  ];

  const steps = content.steps.map((step, index) => ({
    ...step,
    icon: icons[index] || icons[0]
  }));

  return (
    <section className="py-20 bg-white dark:bg-gray-900 transition-colors duration-200">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            {content.title}
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            {content.subtitle}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="mb-6 flex justify-center">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">{step.title}</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
