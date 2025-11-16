'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Star, Heart, Eye, ArrowRight, Sparkles, BookOpen, Clock, Users, Zap, Lock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

interface PopularStory {
  id: string | number;
  title: string;
  views: string;
  rating: number;
  image: string;
  content: string;
  author?: string;
  likes?: number;
}

const Hero = () => {
  const router = useRouter();
  const [popularStories, setPopularStories] = useState<PopularStory[]>([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [heroContent, setHeroContent] = useState({
    welcomeText: "Welcome to Smut Story Finder!",
    title1: "Safe, Secure & Private",
    title2: "AI Smut Story Generation",
    description: "Your privacy is important to us. Our platform guarantees confidentiality, ensuring that your preferences remain private while you explore our AI smut story generator.",
    ctaButton: "Start Creating",
    ctaButtonSecondary: "Explore Stories"
  });

  const [howToGenerateContent, setHowToGenerateContent] = useState({
    title: "How to Generate Good Smut Stories?",
    description: "Our smut story generator creates personalized, exciting AI smut stories by understanding your preferences and generating captivating content based on your choices and input.",
    steps: [
      {
        title: "Describe The Smut Story & Style",
        description: "Choose your desired theme, characters, and tone for the story. Whether you prefer sensual romance, daring adventures, or fantasy encounters, our smut AI ensures a personalized experience."
      },
      {
        title: "Provide The Length",
        description: "Decide the length of your smut AI story and how long you want your AI smut story to be. Whether you prefer a quick, steamy read or a detailed, immersive narrative, our smut generator adapts to your preferences."
      },
      {
        title: "Choose the Creativity Level",
        description: "Select the creativity level for your AI smut story generator. Whether you want a straightforward narrative or an imaginative, intricate plot, we tailor the story's complexity to match your desires."
      }
    ],
    buttonText: "Generate your own story"
  });

  const [popularStoriesContent, setPopularStoriesContent] = useState({
    title: "Popular Smut AI Stories"
  });

  const [smutAIForEveryoneContent, setSmutAIForEveryoneContent] = useState({
    title: "Smut AI for Everyone:",
    subtitle: "Personal And Professional Use",
    personalUseTitle: "Personal Use:",
    personalUseFeatures: [
      {
        title: "Tailored Smut Story",
        description: "Customize your AI smut story to suit your personal preferences. Choose from various themes, characters, and settings for a unique experience every time."
      },
      {
        title: "Instant Access to Exciting Content",
        description: "With our smut story generator, enjoy instant access to fresh, engaging AI-generated smut tailored to your desires whenever you want a thrilling read."
      },
      {
        title: "Private and Discreet Experience",
        description: "Enjoy complete privacy with our platform, creating AI smut stories without any concerns. Your preferences and stories remain fully confidential."
      }
    ],
    professionalUseTitle: "Professional Use:",
    professionalUseFeatures: [
      {
        title: "Creative Content for Writers",
        description: "Use our smut AI to inspire or generate story ideas. Whether for erotic writing or narrative development, the smut story generator can fuel your creativity."
      },
      {
        title: "Content Creation for Adult Websites",
        description: "Create custom AI smut stories for adult platforms or businesses. Generate engaging and original content that fits specific niches and attracts more readers."
      },
      {
        title: "Enhanced Erotica Marketing",
        description: "For businesses in the adult entertainment industry, our AI erotica generator allows for rapid and high-quality content production, helping you stay ahead in a competitive market."
      }
    ]
  });

  const [whyChooseUsContent, setWhyChooseUsContent] = useState({
    title: "Why Choose Smut Story Finder?",
    subtitle: "Experience the best AI-powered smut story generation with unmatched features and quality",
    features: [
      {
        title: "Advanced AI Technology",
        description: "Powered by cutting-edge AI that understands context, emotions, and creates compelling narratives tailored to your preferences."
      },
      {
        title: "100% Private & Secure",
        description: "Your privacy is our priority. All stories and preferences are encrypted and never shared. Create freely without concerns."
      },
      {
        title: "Lightning Fast Generation",
        description: "Get your personalized stories in seconds. No waiting, no delays - instant gratification for your creative desires."
      },
      {
        title: "Unlimited Customization",
        description: "Choose themes, characters, settings, tone, and length. Every story is uniquely crafted to match your exact specifications."
      },
      {
        title: "Active Community",
        description: "Join thousands of satisfied users exploring their creativity. Share, discover, and connect with like-minded individuals."
      },
      {
        title: "24/7 Availability",
        description: "Create stories anytime, anywhere. Our platform is always ready to bring your fantasies to life, day or night."
      }
    ]
  });

  const [statsContent, setStatsContent] = useState({
    stats: [
      {
        label: "Active Users",
        value: "100K+"
      },
      {
        label: "Stories Created",
        value: "1M+"
      },
      {
        label: "Satisfaction",
        value: "99.9%"
      },
      {
        label: "Generation Time",
        value: "<30s"
      }
    ]
  });

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      setIsCheckingAuth(true);
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Auth check error:', error);
          setIsAuthenticated(false);
        } else {
          setIsAuthenticated(!!session);
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  // Fetch hero content from API
  useEffect(() => {
    const fetchHeroContent = async () => {
      try {
        // Add cache-busting timestamp to force fresh fetch
        const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.content?.hero) {
            setHeroContent(prev => ({
              ...prev,
              ...data.content.hero
            }));
          }
          if (data.content?.howToGenerate) {
            setHowToGenerateContent(prev => ({
              ...prev,
              ...data.content.howToGenerate,
              steps: data.content.howToGenerate.steps || prev.steps
            }));
          }
          if (data.content?.popularStories) {
            setPopularStoriesContent(data.content.popularStories);
          }
          if (data.content?.smutAIForEveryone) {
            setSmutAIForEveryoneContent(prev => ({
              ...prev,
              ...data.content.smutAIForEveryone,
              personalUseFeatures: data.content.smutAIForEveryone.personalUseFeatures || prev.personalUseFeatures,
              professionalUseFeatures: data.content.smutAIForEveryone.professionalUseFeatures || prev.professionalUseFeatures
            }));
          }
          if (data.content?.whyChooseUs) {
            setWhyChooseUsContent(prev => ({
              ...prev,
              ...data.content.whyChooseUs,
              features: data.content.whyChooseUs.features || prev.features
            }));
          }
          if (data.content?.stats) {
            setStatsContent(prev => ({
              ...prev,
              stats: data.content.stats.stats || prev.stats
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching hero content:', error);
        // Use default content on error
      }
    };
    fetchHeroContent();
    
    // Listen for content updates from admin panel
    const handleStorageChange = () => {
      fetchHeroContent();
    };
    
    // Listen for custom event when content is saved
    window.addEventListener('contentUpdated', handleStorageChange);
    
    // Also poll every 30 seconds for updates (optional, can be removed)
    const interval = setInterval(fetchHeroContent, 30000);
    
    return () => {
      window.removeEventListener('contentUpdated', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Fetch popular stories from API - ONLY REAL STORIES, NO MOCK DATA
  useEffect(() => {
    const fetchPopularStories = async () => {
      try {
        setLoadingStories(true);
        const response = await fetch('/api/stories/popular?limit=6');
        
        if (response.ok) {
          const data = await response.json();
          if (data.stories && data.stories.length > 0) {
            console.log(`✅ Hero: Loaded ${data.stories.length} real stories from database`);
            console.log('📸 Hero: Cover images received:');
            data.stories.forEach((story: any, index: number) => {
              console.log(`  ${index + 1}. "${story.title}": image="${story.image}"`);
            });
            setPopularStories(data.stories);
          } else {
            console.log('⚠️ No published stories found in database. Stories will only show when published.');
            // Show empty state - NO MOCK DATA
            setPopularStories([]);
          }
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('❌ API error:', response.status, errorData);
          // Show empty state on error - NO MOCK DATA
          setPopularStories([]);
        }
      } catch (error) {
        console.error('❌ Error fetching popular stories:', error);
        // Show empty state on error - NO MOCK DATA
        setPopularStories([]);
      } finally {
        setLoadingStories(false);
      }
    };

    fetchPopularStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReadStory = (story: any) => {
    if (story.slug) {
      router.push(`/story/${story.slug}`);
    } else {
      router.push(`/story/${story.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative py-20 px-4 text-center overflow-hidden bg-gradient-to-br from-purple-200 via-pink-200 to-purple-100 dark:from-gray-800 dark:via-purple-900/30 dark:to-gray-800">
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
              <span className="text-purple-600 font-semibold text-lg">{heroContent.welcomeText}</span>
              <Sparkles className="h-8 w-8 text-purple-600" />
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight px-4">
              <span className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent animate-fade-in-up">
                {heroContent.title1}
              </span>
              <br />
              <span className="inline-block bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent animate-fade-in-up animation-delay-300">
                {heroContent.title2}
              </span>
            </h1>
            
            <p className="text-sm sm:text-base md:text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed px-4">
              {heroContent.description}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-stretch sm:items-center mb-12 px-4 w-full sm:w-auto">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 sm:px-8 py-6 sm:py-7 text-sm sm:text-base font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 w-full sm:w-auto"
                onClick={() => {
                  if (isAuthenticated) {
                    router.push('/create');
                  } else {
                    router.push('/auth/login?redirectTo=/create');
                  }
                }}
              >
                {heroContent.ctaButton}
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-3 border-purple-500 text-purple-700 hover:bg-purple-50 px-6 sm:px-8 py-6 sm:py-7 text-sm sm:text-base font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 w-full sm:w-auto"
                onClick={() => router.push('/explore')}
              >
                {heroContent.ctaButtonSecondary}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How to Generate Good Smut Stories */}
      <section className="relative py-20 px-4 overflow-hidden bg-gradient-to-br from-purple-100 via-pink-50 to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 transition-colors duration-200">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="container mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 dark:text-white">
              {howToGenerateContent.title.includes('Smut Stories') ? (
                <>
                  {howToGenerateContent.title.split('Smut Stories')[0]}
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Smut Stories</span>
                  {howToGenerateContent.title.split('Smut Stories')[1] || ''}
                </>
              ) : (
                howToGenerateContent.title
              )}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto text-lg">
              {howToGenerateContent.description}
            </p>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mb-12">
            {howToGenerateContent.steps.map((step, index) => {
              const icons = [BookOpen, Sparkles, Heart];
              const Icon = icons[index] || BookOpen;
              const borderColors = [
                'border-purple-100 dark:border-gray-700 hover:border-purple-300',
                'border-pink-100 dark:border-gray-700 hover:border-pink-300',
                'border-purple-100 dark:border-gray-700 hover:border-purple-300'
              ];
              const gradientColors = [
                'from-purple-600 via-purple-500 to-pink-600',
                'from-pink-600 via-purple-500 to-purple-600',
                'from-purple-600 via-pink-500 to-purple-600'
              ];
              const textGradients = [
                'from-purple-700 to-pink-600',
                'from-pink-600 to-purple-700',
                'from-purple-700 to-pink-600'
              ];
              
              return (
                <div key={index} className={`group relative bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-xl p-10 shadow-xl hover:shadow-2xl transition-all duration-500 border ${borderColors[index] || borderColors[0]} hover:-translate-y-2 overflow-hidden`}>
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
              
              {/* Icon with glow effect */}
                  <div className={`relative bg-gradient-to-br ${gradientColors[index] || gradientColors[0]} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg group-hover:shadow-purple-500/50 group-hover:scale-110 transition-all duration-500`}>
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-2xl blur-md opacity-0 group-hover:opacity-60 transition-opacity duration-500"></div>
                    <Icon className="h-7 w-7 text-white relative z-10 group-hover:rotate-12 transition-transform duration-500" />
              </div>
              
                  <h3 className={`text-xl font-bold bg-gradient-to-r ${textGradients[index] || textGradients[0]} bg-clip-text text-transparent mb-5 text-center group-hover:scale-105 transition-transform duration-300`}>
                    {step.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-center leading-relaxed text-sm">
                    {step.description}
              </p>
            </div>
              );
            })}
          </div>

          <div className="text-center">
            <Button 
              onClick={() => {
                if (isAuthenticated) {
                  router.push('/create');
                } else {
                  router.push('/auth/login?redirectTo=/create');
                }
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              {howToGenerateContent.buttonText}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Popular Smut AI Stories */}
      <section className="py-16 px-4 bg-white/50 dark:bg-gray-900/50 transition-colors duration-200">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {popularStoriesContent.title}
          </h2>
          
          <div className="max-w-6xl mx-auto">
            {loadingStories ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                <span className="ml-3 text-gray-600 dark:text-gray-400">Loading popular stories...</span>
              </div>
            ) : popularStories.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400">No popular stories available at the moment.</p>
              </div>
            ) : (
              <Carousel
                opts={{
                  align: "start",
                  loop: true,
                }}
                className="w-full"
              >
                <CarouselContent className="-ml-4">
                  {popularStories.map((story) => (
                  <CarouselItem key={story.id} className="pl-4 basis-1/2 md:basis-1/2 lg:basis-1/3">
                    <Card className="h-full hover:shadow-xl transition-all duration-300 cursor-pointer group overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                      <div className="aspect-video overflow-hidden">
                        <img 
                          src={story.image} 
                          alt={story.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <CardContent className="p-3 md:p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium dark:text-gray-200">{story.rating}</span>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Eye className="h-4 w-4" />
                            <span>{story.views}</span>
                          </div>
                        </div>
                        
                        <h3 className="font-bold text-sm md:text-lg mb-2 text-gray-800 dark:text-gray-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
                          {story.title}
                        </h3>
                        
                        <p className="text-gray-600 dark:text-gray-300 text-xs md:text-sm mb-3 line-clamp-2 md:line-clamp-3">
                          {story.content}
                        </p>
                        
                        <Button 
                          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs md:text-sm py-2"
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
            )}
          </div>
        </div>
      </section>

      {/* Smut AI for Everyone Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 transition-colors duration-200">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 dark:text-white">
              {smutAIForEveryoneContent.title}
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{smutAIForEveryoneContent.subtitle}</span>
            </h2>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
            {/* Personal Use Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border-2 border-cyan-400 dark:border-cyan-600 hover:shadow-2xl transition-all duration-300">
              <h3 className="text-2xl font-bold text-purple-700 dark:text-purple-400 mb-6">{smutAIForEveryoneContent.personalUseTitle}</h3>
              
              <div className="space-y-6">
                {smutAIForEveryoneContent.personalUseFeatures.map((feature, index) => (
                  <div key={index}>
                    <h4 className="font-bold text-gray-800 dark:text-gray-100 mb-2">{feature.title}</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {feature.description}
                  </p>
                </div>
                ))}
              </div>
            </div>

            {/* Professional Use Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border-2 border-purple-400 dark:border-purple-600 hover:shadow-2xl transition-all duration-300">
              <h3 className="text-2xl font-bold text-purple-700 dark:text-purple-400 mb-6">{smutAIForEveryoneContent.professionalUseTitle}</h3>
              
              <div className="space-y-6">
                {smutAIForEveryoneContent.professionalUseFeatures.map((feature, index) => (
                  <div key={index}>
                    <h4 className="font-bold text-gray-800 dark:text-gray-100 mb-2">{feature.title}</h4>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {feature.description}
                  </p>
                </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 px-4 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 dark:text-white">
              {whyChooseUsContent.title.includes('Smut Story Finder') ? (
                <>
                  {whyChooseUsContent.title.split('Smut Story Finder')[0]}
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Smut Story Finder</span>
                  {whyChooseUsContent.title.split('Smut Story Finder')[1] || ''}
                </>
              ) : (
                whyChooseUsContent.title
              )}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto text-lg">
              {whyChooseUsContent.subtitle}
            </p>
          </div>

          <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {whyChooseUsContent.features.map((feature, index) => {
              const icons = [Sparkles, Heart, Zap, BookOpen, Users, Clock];
              const Icon = icons[index] || Sparkles;
              const bgGradients = [
                'from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700',
                'from-pink-50 to-purple-50 dark:from-gray-800 dark:to-gray-700',
                'from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700',
                'from-pink-50 to-purple-50 dark:from-gray-800 dark:to-gray-700',
                'from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700',
                'from-pink-50 to-purple-50 dark:from-gray-800 dark:to-gray-700'
              ];
              const iconGradients = [
                'from-purple-600 to-pink-600',
                'from-pink-600 to-purple-600',
                'from-purple-600 to-pink-600',
                'from-pink-600 to-purple-600',
                'from-purple-600 to-pink-600',
                'from-pink-600 to-purple-600'
              ];
              
              return (
                <div key={index} className={`group bg-gradient-to-br ${bgGradients[index] || bgGradients[0]} rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
                  <div className={`bg-gradient-to-r ${iconGradients[index] || iconGradients[0]} w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-8 w-8 text-white" />
              </div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-3">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    {feature.description}
              </p>
            </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {statsContent.stats.map((stat, index) => {
                const icons = [Users, BookOpen, Zap, Clock];
                const Icon = icons[index] || Users;
                const iconGradients = [
                  'from-purple-600 to-pink-600',
                  'from-pink-500 to-purple-500',
                  'from-purple-500 to-blue-500',
                  'from-pink-600 to-purple-600'
                ];
                
                return (
                  <div key={index} className="group">
                    <div className={`bg-gradient-to-r ${iconGradients[index] || iconGradients[0]} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-8 w-8 text-white" />
                </div>
                    <div className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">{stat.value}</div>
                    <div className="text-gray-600 dark:text-gray-300">{stat.label}</div>
              </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;
