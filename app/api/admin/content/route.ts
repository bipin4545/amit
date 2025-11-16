import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';

// Admin authentication middleware
async function requireAdmin(request: NextRequest) {
  return true; // Disabled for development
}

// GET - Fetch all frontend content
export async function GET(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Get default content structure
    const defaultContent = getDefaultContent();
    
    if (!supabase) {
      return NextResponse.json({ content: defaultContent });
    }

    // Try to fetch from frontend_content table
    const { data, error } = await supabase
      .from('frontend_content')
      .select('*')
      .order('section', { ascending: true });

    if (error) {
      // If table doesn't exist, return default content structure
      console.warn('Frontend content table not found, returning defaults:', error.message);
      return NextResponse.json({ content: defaultContent });
    }

    // Start with default content and merge saved content
    const contentMap: Record<string, any> = { ...defaultContent };
    
    if (data && Array.isArray(data)) {
      data.forEach((item: any) => {
        if (item.section && item.content) {
          // Deep merge saved content with defaults
          contentMap[item.section] = {
            ...defaultContent[item.section as keyof typeof defaultContent],
            ...item.content
          };
        }
      });
    }

    return NextResponse.json({ content: contentMap });
  } catch (error: any) {
    console.error('Error fetching frontend content:', error);
    return NextResponse.json({ content: getDefaultContent() });
  }
}

// PUT - Update frontend content
export async function PUT(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { section, content } = body;

    if (!section || !content) {
      return NextResponse.json(
        { error: 'Section and content are required' },
        { status: 400 }
      );
    }

    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    // Try to upsert (insert or update) the content
    const { data, error } = await supabase
      .from('frontend_content')
      .upsert(
        {
          section,
          content,
          updated_at: new Date().toISOString()
        },
        {
          onConflict: 'section'
        }
      )
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error);
      
      // Check if table exists
      if (error.code === '42P01' || error.message?.includes('does not exist') || error.message?.includes('relation') && error.message?.includes('does not exist')) {
        return NextResponse.json(
          { 
            error: 'Database table not found',
            message: 'The frontend_content table does not exist. Please create it first.',
            instructions: [
              '1. Go to your Supabase Dashboard',
              '2. Open SQL Editor',
              '3. Run the SQL from supabase_frontend_content_table.sql file',
              '4. Or run this SQL:',
              '',
              'CREATE TABLE IF NOT EXISTS frontend_content (',
              '  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,',
              '  section TEXT UNIQUE NOT NULL,',
              '  content JSONB NOT NULL DEFAULT \'{}\',',
              '  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),',
              '  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()',
              ');',
              '',
              'ALTER TABLE frontend_content ENABLE ROW LEVEL SECURITY;',
              '',
              'CREATE POLICY "Public content is viewable by everyone"',
              'ON frontend_content FOR SELECT USING (true);',
              '',
              'CREATE POLICY "Admins can manage content"',
              'ON frontend_content FOR ALL USING (true);'
            ],
            details: error.message,
            errorCode: error.code
          },
          { status: 500 }
        );
      }
      
      // Check for RLS policy issues
      if (error.code === '42501' || error.message?.includes('permission denied') || error.message?.includes('new row violates row-level security')) {
        return NextResponse.json(
          { 
            error: 'Permission denied',
            message: 'Row Level Security (RLS) policy is blocking the operation.',
            instructions: [
              'Please run this SQL in Supabase SQL Editor:',
              '',
              'DROP POLICY IF EXISTS "Admins can manage content" ON frontend_content;',
              'CREATE POLICY "Admins can manage content"',
              'ON frontend_content FOR ALL',
              'USING (true);'
            ],
            details: error.message,
            errorCode: error.code
          },
          { status: 500 }
        );
      }
      
      return NextResponse.json(
        { 
          error: 'Failed to update content',
          message: error.message || 'Unknown database error',
          errorCode: error.code,
          details: error,
          hint: 'Check browser console and server logs for more details'
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Content updated successfully',
      data 
    });
  } catch (error: any) {
    console.error('Error updating frontend content:', error);
    return NextResponse.json(
      { error: 'Failed to update content', details: error.message },
      { status: 500 }
    );
  }
}

// Default content structure
function getDefaultContent() {
  return {
    hero: {
      welcomeText: "Welcome to Smut Story Finder!",
      title1: "Safe, Secure & Private",
      title2: "AI Smut Story Generation",
      description: "Your privacy is important to us. Our platform guarantees confidentiality, ensuring that your preferences remain private while you explore our AI smut story generator.",
      ctaButton: "Start Creating",
      ctaButtonSecondary: "Explore Stories"
    },
    footer: {
      description: "Smut Story Finder is a top AI-driven platform for generating custom smut stories. Create personalized, stories instantly based on your specific desires. Experience tailored AI smut story creation.",
      copyright: "© 2024 SmutStoryFinder.ai. All rights reserved.",
      disclaimer: "🔞 this is demo contnet.",
      footerNote: "SmutStoryFinder.ai uses advanced AI technology to generate fictional adult content. All stories are works of fiction and any resemblance to real persons is purely coincidental."
    },
    howItWorks: {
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
    },
    about: {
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
    },
    contact: {
      heroTitle: "Contact Us",
      heroSubtitle: "We'd love to hear from you!",
      heroDescription: "Have questions, feedback, or need support? Reach out to our team and we'll get back to you as soon as possible.",
      formTitle: "Send us a message",
      contactInfoTitle: "Get in touch",
      email: "support@storygen.com",
      phone: "+1 (555) 123-4567",
      address: "123 Story Street\nCreative City, CC 12345\nUnited States",
      businessHoursTitle: "Business Hours",
      businessHours: [
        "Monday - Friday: 9:00 AM - 6:00 PM EST",
        "Saturday: 10:00 AM - 4:00 PM EST",
        "Sunday: Closed"
      ]
    },
    featuredStories: {
      title: "Featured Stories",
      subtitle: "Discover the most popular and highly-rated stories from our community"
    },
    blogCarousel: {
      title: "Latest from Our Blog",
      subtitle: "Insights, tips, and inspiration for writers and readers alike"
    },
    testimonials: {
      title: "What Our Users Say",
      subtitle: "Join thousands of satisfied readers who love our platform"
    },
    storyGenerator: {
      title: "AI Story Generator",
      description: "Tell us what you're in the mood for, and our AI will craft a personalized story just for you.",
      cardTitle: "Premium Story Generator",
      cardDescription: "Create personalized, high-quality adult stories with advanced AI",
      whatYouGetTitle: "✨ What You Get:",
      whatYouGet: [
        "Personalized character creation",
        "Custom plot development",
        "Multiple genre options",
        "Adjustable content intensity",
        "Professional writing quality"
      ],
      perfectForTitle: "🎯 Perfect For:",
      perfectFor: [
        "Personal entertainment",
        "Creative inspiration",
        "Exploring fantasies safely",
        "Gift for partners",
        "Content creation"
      ],
      buttonText: "Start Creating Your Story",
      footerText: "🔒 100% Private & Secure • No Account Required to Start"
    },
    howToGenerate: {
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
    },
    popularStories: {
      title: "Popular Smut AI Stories"
    },
    smutAIForEveryone: {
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
    },
    whyChooseUs: {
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
    },
    stats: {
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
    }
  };
}

