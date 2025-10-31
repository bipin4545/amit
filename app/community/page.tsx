import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const CommunityGuidelines = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Community Guidelines
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-lg mb-6">
              Our community is built on respect, creativity, and shared enjoyment. These guidelines 
              help ensure a positive experience for all users of SmutStoryFinder.ai.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Respect and Safety</h2>
            <ul className="mb-4 list-disc pl-6">
              <li>Treat all community members with respect and courtesy</li>
              <li>No harassment, bullying, or discriminatory behavior</li>
              <li>Report any inappropriate content or behavior immediately</li>
              <li>Respect others' boundaries and consent themes</li>
            </ul>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Content Guidelines</h2>
            <ul className="mb-4 list-disc pl-6">
              <li>All content must be fictional and intended for adults 18+</li>
              <li>Tag your stories appropriately with themes and warnings</li>
              <li>Avoid real person fiction or non-consensual themes</li>
              <li>Original content only - no plagiarism or copyright infringement</li>
            </ul>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Platform Usage</h2>
            <ul className="mb-4 list-disc pl-6">
              <li>Use the platform as intended for adult story generation and sharing</li>
              <li>Do not attempt to exploit or abuse the system</li>
              <li>Keep discussions relevant to the platform's purpose</li>
              <li>Report bugs and provide constructive feedback</li>
            </ul>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Consequences</h2>
            <p className="mb-4">
              Violations of these guidelines may result in content removal, account suspension, 
              or permanent banning. We reserve the right to enforce these guidelines at our discretion.
            </p>
            
            <p className="text-sm text-muted-foreground mt-8">
              Last updated: October 2024
            </p>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default CommunityGuidelines;
