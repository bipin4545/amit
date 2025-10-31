import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Privacy Policy
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-lg mb-6">
              At SmutStoryFinder.ai, we are committed to protecting your privacy and personal information. 
              This Privacy Policy explains how we collect, use, and safeguard your data.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Information We Collect</h2>
            <p className="mb-4">
              We collect information you provide directly to us, such as when you create an account, 
              generate stories, or contact us for support. This may include your email address, 
              username, and preferences.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">How We Use Your Information</h2>
            <p className="mb-4">
              We use the information we collect to provide, maintain, and improve our services, 
              process transactions, send you technical notices and support messages, and communicate 
              with you about products, services, and promotional offers.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Data Security</h2>
            <p className="mb-4">
              We implement appropriate security measures to protect your personal information against 
              unauthorized access, alteration, disclosure, or destruction. However, no internet 
              transmission is completely secure, and we cannot guarantee absolute security.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Contact Us</h2>
            <p className="mb-4">
              If you have any questions about this Privacy Policy, please contact us at 
              privacy@smutstoryfinder.ai.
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

export default PrivacyPolicy;
