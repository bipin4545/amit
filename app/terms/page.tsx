import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Terms of Service
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-lg mb-6">
              Welcome to SmutStoryFinder.ai. By accessing or using our platform, you agree to be 
              bound by these Terms of Service. Please read them carefully.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Acceptance of Terms</h2>
            <p className="mb-4">
              By accessing and using SmutStoryFinder.ai, you accept and agree to be bound by the 
              terms and provision of this agreement. If you do not agree to abide by the above 
              terms, please do not use this service.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Age Requirements</h2>
            <p className="mb-4">
              You must be at least 18 years old to use this service. This platform contains 
              adult content and is not intended for minors. By using our service, you confirm 
              that you are of legal age in your jurisdiction.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">User Accounts</h2>
            <p className="mb-4">
              You are responsible for maintaining the confidentiality of your account and password. 
              You agree to accept responsibility for all activities that occur under your account 
              or password. You must notify us immediately of any unauthorized use of your account.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Content and Conduct</h2>
            <p className="mb-4">
              All content generated on our platform is fictional. You agree not to use the service 
              for any illegal purposes or to generate content that violates our community guidelines.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Limitation of Liability</h2>
            <p className="mb-4">
              SmutStoryFinder.ai shall not be liable for any indirect, incidental, special, 
              consequential, or punitive damages resulting from your use of the service.
            </p>
            
            <h2 className="text-2xl font-semibold mb-4 mt-8">Contact Information</h2>
            <p className="mb-4">
              For questions about these Terms of Service, please contact us at legal@smutstoryfinder.ai.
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

export default TermsOfService;
