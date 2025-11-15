'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Heart, Target, Users, Shield, Zap, Navigation } from 'lucide-react';

const About = () => {
  const [content, setContent] = useState({
    heroTitle: "Our Story: Smut Story Finder\nHey there! We're\nHere?",
    heroDescription: "Welcome to SmutStoryFinder.ai! Launched in 2025, our platform is dedicated to helping you easily discover, explore, and enjoy unique adult stories. With an intuitive search engine powered by AI, we are committed to providing a diverse range of high-quality, engaging content that matches your preferences.",
    whyWeCreatedTitle: "Why We Created Smut Story Finder?",
    whyWeCreatedDescription: "We created SmutStoryFinder.ai to make discovering adult stories easier and more personalized. With a growing demand for diverse, high-quality content, we wanted to offer a platform that uses advanced AI to help users find stories that match their unique tastes. Our mission is to enhance your reading experience by providing the best recommendations and seamless navigation.",
    personalizedTitle: "Crafting Personalized Adult Story Experiences",
    personalizedSubtitle: "We are dedicated to creating a personalized experience for every reader. Our platform makes finding your perfect smut story easier, quicker, and more enjoyable than ever before.",
    personalizedFeatures: [
      {
        title: "AI-Driven Recommendations",
        description: "Our smut story generator learns from your preferences, ensuring each suggestion is aligned with your tastes. Enjoy discovering stories that perfectly match your interests."
      },
      {
        title: "Diverse Genres and Themes",
        description: "We offer an extensive selection of genres and themes in our smut story collection. Whether you crave fantasy, romance, or something more adventurous, there's always something exciting to explore."
      },
      {
        title: "User-Friendly Navigation",
        description: "Navigating through our platform is a breeze. With easy filters and an intuitive layout, finding the right smut story is effortless, ensuring a smooth and enjoyable experience every time."
      }
    ],
    commitmentTitle: "Our Commitment to Quality Content",
    commitmentDescription1: "We are dedicated to providing our readers with the highest quality content. Recognizing that everyone has different preferences, we offer a diverse selection of adult stories, carefully chosen to ensure there is something for everyone. Each story on our platform is thoughtfully curated to meet our strict standards for quality, engaging writing, and captivating themes.",
    commitmentDescription2: "We believe in offering more than just a large quantity of content; we aim to create an immersive experience where you can discover stories that genuinely resonate with your interests. Our goal is to provide content that is not only entertaining but also meaningful, encouraging you to return for more.",
    perfectStoryTitle: "Perfect Smut Story: Just for You",
    perfectStorySubtitle: "A New Era of AI Adult Story Discovery",
    perfectStoryDescription: "We create unique smut AI stories just for you. Whether you are into steamy romance, wild fantasies, or anything in between, we have got something that suits your desires. Every story is designed to bring your deepest fantasies to life, offering an experience that feels truly personal."
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.content?.about) {
            setContent(prev => ({
              ...prev,
              ...data.content.about,
              personalizedFeatures: data.content.about.personalizedFeatures || prev.personalizedFeatures
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching about content:', error);
      }
    };
    fetchContent();
    
    const handleContentUpdate = () => fetchContent();
    window.addEventListener('contentUpdated', handleContentUpdate);
    return () => window.removeEventListener('contentUpdated', handleContentUpdate);
  }, []);

  const icons = [Zap, Target, Navigation];

  return (
    <div className="min-h-screen bg-background dark:bg-slate-900">
      <Header />
      
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-[1300px] mx-auto">
          {/* Hero Section */}
          <div className="grid md:grid-cols-2 gap-8 mb-16 items-center max-w-[1300px] mx-auto">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                {content.heroTitle.split('\n').map((line, i) => (
                  <React.Fragment key={i}>
                    {line}
                    {i < content.heroTitle.split('\n').length - 1 && <br />}
                  </React.Fragment>
                ))}
              </h1>
              <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                {content.heroDescription}
              </p>
            </div>
            <div className="flex justify-center">
              <img
                src="/smutstory-3-1536x1310.webp"
                alt="Smut Story Finder Illustration"
                className="max-w-lg h-auto rounded-lg"
              />
            </div>
          </div>

          {/* Why We Created Section */}
          <section className="mb-16">
            <div className="grid md:grid-cols-2 gap-12 items-center max-w-[1300px] mx-auto">
              <div className="flex justify-start">
                <img
                  src="/smut-story-4-1536x986.webp"
                  alt="Why We Created Illustration"
                  className="max-w-xl h-auto rounded-lg"
                />
              </div>
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                  {content.whyWeCreatedTitle}
                </h2>
                <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                  {content.whyWeCreatedDescription}
                </p>
              </div>
            </div>
          </section>

          {/* Crafting Personalized Experiences */}
          <section className="mb-16 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800 rounded-3xl p-8 md:p-12 max-w-[1300px] mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                {content.personalizedTitle}
              </h2>
              <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
                {content.personalizedSubtitle}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {content.personalizedFeatures.map((feature, index) => {
                const Icon = icons[index] || Zap;
                const bgColors = [
                  'from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30',
                  'from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30',
                  'from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30'
                ];
                const iconColors = [
                  'text-pink-600 dark:text-pink-400',
                  'text-purple-600 dark:text-purple-400',
                  'text-indigo-600 dark:text-indigo-400'
                ];
                return (
                  <div key={index} className={`bg-gradient-to-br ${bgColors[index] || bgColors[0]} rounded-[10px] p-8 shadow-lg border text-center hover:shadow-2xl hover:scale-105 transition-all duration-300`}>
                    <div className={`w-20 h-20 bg-gradient-to-br ${bgColors[index]?.replace('100', '200').replace('900/30', '800') || 'from-pink-200 to-purple-200 dark:from-pink-800 dark:to-purple-800'} rounded-full flex items-center justify-center mb-6 mx-auto`}>
                      <Icon className={`h-10 w-10 ${iconColors[index] || iconColors[0]}`} />
                </div>
                    <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{feature.title}</h3>
                <p className="text-gray-600 dark:text-slate-300 leading-relaxed">
                      {feature.description}
                </p>
              </div>
                );
              })}
            </div>
          </section>

          {/* Commitment to Quality */}
          <section className="mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-center text-gray-900 dark:text-white">
              {content.commitmentTitle}
            </h2>
            <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed text-center max-w-4xl mx-auto">
              {content.commitmentDescription1}
            </p>
            <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed text-center max-w-4xl mx-auto mt-6">
              {content.commitmentDescription2}
            </p>
          </section>

          {/* Perfect Smut Story Section */}
          <section className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-slate-800 dark:to-slate-700 rounded-3xl p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8 items-center max-w-[1300px] mx-auto">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                  {content.perfectStoryTitle}
                </h2>
                <p className="text-xl font-semibold text-pink-600 dark:text-pink-400 mb-6">
                  {content.perfectStorySubtitle}
                </p>
                <p className="text-lg text-gray-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                  {content.perfectStoryDescription}
                </p>
              </div>
              <div className="flex justify-center">
                <img
                  src="/smutstory-1-1536x1023.webp"
                  alt="Perfect Smut Story Illustration"
                  className="max-w-xl h-auto rounded-lg"
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
