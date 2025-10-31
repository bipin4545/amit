'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Star, Heart, Eye, ArrowRight, Sparkles, BookOpen, Clock, Users, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { useRouter } from 'next/navigation';

const Hero = () => {
  const router = useRouter();

  const popularStories = [
    {
      id: 1,
      title: "Office After Hours",
      views: "2.1M",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=300&h=200&fit=crop",
      content: "Sarah worked late again, but tonight her boss had other plans that would change everything between them..."
    },
    {
      id: 2,
      title: "Summer Heat",
      views: "1.8M",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1721322800607-8c38375eef04?w=300&h=200&fit=crop",
      content: "The beach vacation was supposed to be relaxing, but meeting the mysterious stranger next door ignited passion..."
    },
    {
      id: 3,
      title: "Forbidden Desire",
      views: "2.5M",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=200&fit=crop",
      content: "When the new professor arrived, Emma knew she was in trouble. The attraction was undeniable and dangerous..."
    },
    {
      id: 4,
      title: "Midnight Confession",
      views: "1.6M",
      rating: 4.6,
      image: "https://images.unsplash.com/photo-1500673922987-e212871fec22?w=300&h=200&fit=crop",
      content: "The late-night coffee shop meetings were innocent until the night everything changed between them..."
    }
  ];

  const handleReadStory = (story: any) => {
    router.push(`/story/${story.id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 text-center overflow-hidden bg-gradient-to-br from-purple-200 via-pink-200 to-purple-100">
        {/* Sophisticated background effects */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Soft gradient orbs */}
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-purple-400/30 rounded-full filter blur-3xl"></div>
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-pink-400/30 rounded-full filter blur-3xl"></div>
          <div className="absolute -bottom-20 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-purple-300/20 rounded-full filter blur-3xl"></div>
        </div>
        
        {/* Elegant overlay pattern */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `linear-gradient(45deg, rgba(147, 51, 234, 0.1) 25%, transparent 25%, transparent 75%, rgba(147, 51, 234, 0.1) 75%, rgba(147, 51, 234, 0.1)), 
                           linear-gradient(45deg, rgba(147, 51, 234, 0.1) 25%, transparent 25%, transparent 75%, rgba(147, 51, 234, 0.1) 75%, rgba(147, 51, 234, 0.1))`,
          backgroundSize: '60px 60px',
          backgroundPosition: '0 0, 30px 30px'
        }}></div>
        
        {/* Vignette effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-purple-900/5"></div>
        
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles className="h-8 w-8 text-purple-600" />
              <span className="text-purple-600 font-semibold text-lg">Welcome to Smut Story Finder!</span>
              <Sparkles className="h-8 w-8 text-purple-600" />
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight px-4">
              <span className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent animate-fade-in-up">
                Safe, Secure & Private
              </span>
              <br />
              <span className="inline-block bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent animate-fade-in-up animation-delay-300">
                AI Smut Story Generation
              </span>
            </h1>
            
            <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed px-4">
              Your privacy is important to us. Our platform guarantees confidentiality, ensuring that your preferences remain private while you explore our AI smut story generator.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-stretch sm:items-center mb-12 px-4 w-full sm:w-auto">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 sm:px-8 py-6 sm:py-7 text-sm sm:text-base font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 w-full sm:w-auto"
                onClick={() => router.push('/create')}
              >
                Create AI Smut Story For Free
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-3 border-purple-500 text-purple-700 hover:bg-purple-50 px-6 sm:px-8 py-6 sm:py-7 text-sm sm:text-base font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 w-full sm:w-auto"
                onClick={() => document.getElementById('featured-stories')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore Popular Smut Story
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How to Generate Good Smut Stories */}
      <section className="relative py-20 px-4 overflow-hidden bg-gradient-to-br from-purple-100 via-pink-50 to-purple-50">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              How to Generate Good <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Smut Stories</span>?
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              Our smut story generator creates personalized, exciting AI smut stories by understanding your preferences and generating captivating content based on your choices and input.
            </p>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mb-12">
            {/* Step 1 */}
            <div className="group relative bg-white/95 backdrop-blur-sm rounded-xl p-10 shadow-xl hover:shadow-2xl transition-all duration-500 border border-purple-100 hover:border-purple-300 hover:-translate-y-2 overflow-hidden">
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
              
              {/* Icon with glow effect */}
              <div className="relative bg-gradient-to-br from-purple-600 via-purple-500 to-pink-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-purple-500/50 group-hover:scale-110 transition-all duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"></div>
                <BookOpen className="h-7 w-7 text-white relative z-10 group-hover:rotate-12 transition-transform duration-500" />
              </div>
              
              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent mb-5 text-center group-hover:scale-105 transition-transform duration-300">
                Describe The Smut Story & Style
              </h3>
              <p className="text-gray-600 text-center leading-relaxed text-sm">
                Choose your desired theme, characters, and tone for the story. Whether you prefer sensual romance, daring adventures, or fantasy encounters, our smut AI ensures a personalized experience.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group relative bg-white/95 backdrop-blur-sm rounded-xl p-10 shadow-xl hover:shadow-2xl transition-all duration-500 border border-pink-100 hover:border-pink-300 hover:-translate-y-2 overflow-hidden">
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-400 via-purple-400 to-pink-400 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
              
              {/* Icon with glow effect */}
              <div className="relative bg-gradient-to-br from-pink-600 via-purple-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-pink-500/50 group-hover:scale-110 transition-all duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-purple-400 rounded-2xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"></div>
                <Sparkles className="h-7 w-7 text-white relative z-10 group-hover:rotate-12 transition-transform duration-500" />
              </div>
              
              <h3 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-700 bg-clip-text text-transparent mb-5 text-center group-hover:scale-105 transition-transform duration-300">
                Provide The Length
              </h3>
              <p className="text-gray-600 text-center leading-relaxed text-sm">
                Decide the length of your smut AI story and how long you want your AI smut story to be. Whether you prefer a quick, steamy read or a detailed, immersive narrative, our smut generator adapts to your preferences.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group relative bg-white/95 backdrop-blur-sm rounded-xl p-10 shadow-xl hover:shadow-2xl transition-all duration-500 border border-purple-100 hover:border-purple-300 hover:-translate-y-2 overflow-hidden">
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
              
              {/* Icon with glow effect */}
              <div className="relative bg-gradient-to-br from-purple-600 via-pink-500 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-purple-500/50 group-hover:scale-110 transition-all duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"></div>
                <Heart className="h-7 w-7 text-white relative z-10 group-hover:scale-110 group-hover:animate-pulse transition-transform duration-500" />
              </div>
              
              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent mb-5 text-center group-hover:scale-105 transition-transform duration-300">
                Choose the Creativity Level
              </h3>
              <p className="text-gray-600 text-center leading-relaxed text-sm">
                Select the creativity level for your AI smut story generator. Whether you want a straightforward narrative or an imaginative, intricate plot, we tailor the story's complexity to match your desires.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Button 
              onClick={() => router.push('/create')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Generate your own story
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Smut AI Stories */}
      <section className="py-16 px-4 bg-white/50">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Popular Smut AI Stories
          </h2>
          
          <div className="max-w-6xl mx-auto">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {popularStories.map((story) => (
                  <CarouselItem key={story.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <Card className="h-full hover:shadow-xl transition-all duration-300 cursor-pointer group overflow-hidden">
                      <div className="aspect-video overflow-hidden">
                        <img 
                          src={story.image} 
                          alt={story.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{story.rating}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <Eye className="h-4 w-4" />
                            <span>{story.views}</span>
                          </div>
                        </div>
                        
                        <h3 className="font-bold text-lg mb-2 text-gray-800 group-hover:text-purple-600 transition-colors">
                          {story.title}
                        </h3>
                        
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {story.content}
                        </p>
                        
                        <Button 
                          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                          onClick={() => handleReadStory(story)}
                        >
                          Read Story
                        </Button>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-4" />
              <CarouselNext className="right-4" />
            </Carousel>
          </div>
        </div>
      </section>

      {/* Smut AI for Everyone Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Smut AI for Everyone:
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Personal And Professional Use</span>
            </h2>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
            {/* Personal Use Card */}
            <div className="bg-white rounded-2xl p-8 shadow-xl border-2 border-cyan-400 hover:shadow-2xl transition-all duration-300">
              <h3 className="text-2xl font-bold text-purple-700 mb-6">Personal Use:</h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Tailored Smut Story</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Customize your AI smut story to suit your personal preferences. Choose from various themes, characters, and settings for a unique experience every time.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Instant Access to Exciting Content</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    With our smut story generator, enjoy instant access to fresh, engaging AI-generated smut tailored to your desires whenever you want a thrilling read.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Private and Discreet Experience</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Enjoy complete privacy with our platform, creating AI smut stories without any concerns. Your preferences and stories remain fully confidential.
                  </p>
                </div>
              </div>
            </div>

            {/* Professional Use Card */}
            <div className="bg-white rounded-2xl p-8 shadow-xl border-2 border-purple-400 hover:shadow-2xl transition-all duration-300">
              <h3 className="text-2xl font-bold text-purple-700 mb-6">Professional Use:</h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Creative Content for Writers</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Use our smut AI to inspire or generate story ideas. Whether for erotic writing or narrative development, the smut story generator can fuel your creativity.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Content Creation for Adult Websites</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Create custom AI smut stories for adult platforms or businesses. Generate engaging and original content that fits specific niches and attracts more readers.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Enhanced Erotica Marketing</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    For businesses in the adult entertainment industry, our AI erotica generator allows for rapid and high-quality content production, helping you stay ahead in a competitive market.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why Choose <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Smut Story Finder</span>?
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg">
              Experience the best AI-powered smut story generation with unmatched features and quality
            </p>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Advanced AI Technology</h3>
              <p className="text-gray-600 leading-relaxed">
                Powered by cutting-edge AI that understands context, emotions, and creates compelling narratives tailored to your preferences.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-pink-600 to-purple-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">100% Private & Secure</h3>
              <p className="text-gray-600 leading-relaxed">
                Your privacy is our priority. All stories and preferences are encrypted and never shared. Create freely without concerns.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Lightning Fast Generation</h3>
              <p className="text-gray-600 leading-relaxed">
                Get your personalized stories in seconds. No waiting, no delays - instant gratification for your creative desires.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-pink-600 to-purple-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Unlimited Customization</h3>
              <p className="text-gray-600 leading-relaxed">
                Choose themes, characters, settings, tone, and length. Every story is uniquely crafted to match your exact specifications.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="group bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Active Community</h3>
              <p className="text-gray-600 leading-relaxed">
                Join thousands of satisfied users exploring their creativity. Share, discover, and connect with like-minded individuals.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="group bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-pink-600 to-purple-600 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">24/7 Availability</h3>
              <p className="text-gray-600 leading-relaxed">
                Create stories anytime, anywhere. Our platform is always ready to bring your fantasies to life, day or night.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div className="group">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800 mb-2">100K+</div>
                <div className="text-gray-600">Active Users</div>
              </div>
              
              <div className="group">
                <div className="bg-gradient-to-r from-pink-500 to-purple-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <BookOpen className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800 mb-2">1M+</div>
                <div className="text-gray-600">Stories Created</div>
              </div>
              
              <div className="group">
                <div className="bg-gradient-to-r from-purple-500 to-blue-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800 mb-2">99.9%</div>
                <div className="text-gray-600">Satisfaction</div>
              </div>
              
              <div className="group">
                <div className="bg-gradient-to-r from-pink-600 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-800 mb-2">&lt;30s</div>
                <div className="text-gray-600">Generation Time</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;
