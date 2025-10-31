import React from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import StoryGenerator from '@/components/StoryGenerator';
import FeaturedStories from '@/components/FeaturedStories';
import BlogCarousel from '@/components/BlogCarousel';
import Testimonials from '@/components/Testimonials';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      <StoryGenerator />
      <FeaturedStories />
      <BlogCarousel />
      <Testimonials />
      <Footer />
    </div>
  );
}