import React from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import StoryGenerator from '@/components/StoryGenerator';
import BlogCarousel from '@/components/BlogCarousel';
import Testimonials from '@/components/Testimonials';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 transition-colors duration-200">
      <Header />
      <Hero />
      <StoryGenerator />
      <BlogCarousel />
      <Testimonials />
      <Footer />
    </div>
  );
}
