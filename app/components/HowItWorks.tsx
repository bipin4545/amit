
import React from 'react';
import { Wand2, Edit, Heart, Share } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: <Wand2 className="h-12 w-12 text-orange-500" />,
      title: "Create Your Preferences",
      description: "Tell us what you're in the mood for - romance type, characters, setting, and spice level."
    },
    {
      icon: <Edit className="h-12 w-12 text-blue-500" />,
      title: "AI Generates Your Story",
      description: "Our advanced AI creates a personalized story based on your exact preferences and desires."
    },
    {
      icon: <Heart className="h-12 w-12 text-red-500" />,
      title: "Read & Enjoy",
      description: "Dive into your custom story, edit it, regenerate parts, or create new variations."
    },
    {
      icon: <Share className="h-12 w-12 text-green-500" />,
      title: "Share & Discover",
      description: "Publish your favorites and discover amazing stories from our community."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Create your perfect story in just a few simple steps
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="mb-6 flex justify-center">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-800">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
