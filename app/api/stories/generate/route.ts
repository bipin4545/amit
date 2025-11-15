import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import { beautifyStory, extractTitle, extractExcerpt } from '@/lib/story-formatter';
import type { UserProfile, Database, Story, InsertStory } from '@/lib/database.types';
import { CREDIT_COSTS } from '@/lib/credit-system';

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  console.log('=== STORY GENERATION STARTED ===');
  
  try {
    // 1. Get authenticated user
    console.log('Step 1: Checking authentication...');
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      console.error('❌ No authorization header');
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('❌ Authentication failed:', authError?.message || 'No user');
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }
    console.log('✅ User authenticated:', user.id);

    // Create authenticated Supabase client with user's session for RLS policies
    // This is critical: RLS policies check auth.uid() which requires session context
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    const authenticatedSupabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 2. Get story parameters from request
    console.log('Step 2: Parsing request body...');
    const body = await request.json();
    const {
      tropes = [],
      tone = [],
      characters = [],
      setting = [],
      orientation = [],
      pace = 'Medium Story (1000-2000 words)',
      spiciness = 'Moderate',
      customInput = ''
    } = body;
    console.log('Request parameters:', { tropes: tropes.length, tone: tone.length, pace, spiciness });

    // 3. Validate input
    if (!tropes.length && !tone.length && !customInput) {
      console.error('❌ No story parameters provided');
      return NextResponse.json(
        { error: 'Please provide at least some story parameters' },
        { status: 400 }
      );
    }

    // 4. Check user credits and subscription limits
    console.log('Step 3: Checking user credits and limits...');
    const { data: profile, error: profileError } = await authenticatedSupabase
      .from('user_profiles')
      .select('credits, subscription_plan, stories_generated')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('❌ Failed to fetch user profile:', profileError?.message);
      return NextResponse.json(
        { error: 'Failed to fetch user profile', details: profileError?.message },
        { status: 500 }
      );
    }

    // Type assertion for selected fields
    const userProfile = profile as Pick<UserProfile, 'credits' | 'subscription_plan' | 'stories_generated'>;
    console.log('✅ User profile:', { credits: userProfile.credits, plan: userProfile.subscription_plan });

    if (userProfile.credits < CREDIT_COSTS.storyGeneration) {
      return NextResponse.json(
        { error: 'Not enough credits. Please purchase more credits to generate stories.' },
        { status: 402 }
      );
    }

    // Check subscription limits based on plan
    const subscriptionPlan = (userProfile.subscription_plan as 'free' | 'plus' | 'premium') || 'free';
    
    if (subscriptionPlan === 'free') {
      // Free users have no daily/monthly limits - only credit-based limits apply
      // Credits are already checked above
      console.log('Free user - no subscription limits, only credit limits apply');
    } else if (subscriptionPlan === 'plus') {
      // Check monthly story limit for Plus plan (50 stories per month)
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const monthStartISO = monthStart.toISOString();

      const { count: storiesThisMonth, error: countError } = await authenticatedSupabase
        .from('stories')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .gte('created_at', monthStartISO);

      if (countError) {
        console.error('Error counting stories:', countError);
      }

      if ((storiesThisMonth || 0) >= 50) {
        return NextResponse.json(
          { 
            error: 'Monthly limit reached',
            limitReached: true,
            limitType: 'monthly',
            currentCount: storiesThisMonth || 0,
            limit: 50,
            message: 'You have reached your monthly limit of 50 stories. Upgrade to Premium for 150 stories per month!'
          },
          { status: 403 }
        );
      }
    } else if (subscriptionPlan === 'premium') {
      // Check monthly story limit for Premium plan (150 stories per month)
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const monthStartISO = monthStart.toISOString();

      const { count: storiesThisMonth, error: countError } = await authenticatedSupabase
        .from('stories')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .gte('created_at', monthStartISO);

      if (countError) {
        console.error('Error counting stories:', countError);
      }

      if ((storiesThisMonth || 0) >= 150) {
        return NextResponse.json(
          { 
            error: 'Monthly limit reached',
            limitReached: true,
            limitType: 'monthly',
            currentCount: storiesThisMonth || 0,
            limit: 150,
            message: 'You have reached your monthly limit of 150 stories. Please wait for next month or contact support!'
          },
          { status: 403 }
        );
      }
    }

    // 5. Deduct credits BEFORE generating (prevents abuse)
    console.log('Step 4: Deducting credits...');
    let creditDeducted = false;
    
    // Try using RPC function first
    const { data: deductSuccess, error: deductError } = await authenticatedSupabase
      .rpc('deduct_user_credits', {
        p_user_id: user.id,
        p_credits: CREDIT_COSTS.storyGeneration,
        p_description: 'AI Story Generation'
      } as any);

    if (deductError) {
      console.error('Credit deduction RPC error:', deductError);
      console.log('Falling back to manual credit deduction...');
      
      // Fallback: Manually deduct credits if RPC function fails
      const { error: updateError } = await authenticatedSupabase
        .from('user_profiles')
        // @ts-ignore - TypeScript inference issue with Supabase Database types
        .update({ credits: userProfile.credits - CREDIT_COSTS.storyGeneration })
        .eq('id', user.id)
        .gte('credits', CREDIT_COSTS.storyGeneration); // Only update if credits >= required amount
      
      if (updateError) {
        console.error('Manual credit deduction error:', updateError);
        return NextResponse.json(
          { 
            error: 'Failed to deduct credits',
            details: 'Database error. Please try again or contact support.'
          },
          { status: 500 }
        );
      }
      
      creditDeducted = true;
    } else if (!deductSuccess) {
      console.error('Credit deduction failed: User does not have enough credits');
      return NextResponse.json(
        { 
          error: 'Not enough credits. Please purchase more credits to generate stories.',
          credits_remaining: userProfile.credits
        },
        { status: 402 }
      );
    } else {
      creditDeducted = true;
    }

    if (!creditDeducted) {
      return NextResponse.json(
        { error: 'Failed to deduct credits. Please try again.' },
        { status: 500 }
      );
    }

    // 6. Build AI prompt and optimize tokens based on pace
    const wordCountMap: Record<string, { words: string; maxTokens: number }> = {
      'Quick Read (500-1000 words)': { words: '500-1000 words', maxTokens: 1500 },
      'Short Story (500-1000 words)': { words: '500-1000 words', maxTokens: 1500 },
      'Medium Story (1000-2000 words)': { words: '1000-2000 words', maxTokens: 3000 },
      'Long Story (2000-3000 words)': { words: '2000-3000 words', maxTokens: 4500 },
      'Epic Tale (3000+ words)': { words: '3000+ words', maxTokens: 6000 },
      'Epic Story (3000+ words)': { words: '3000+ words', maxTokens: 6000 }
    };

    const paceConfig = wordCountMap[pace] || { words: '1000-2000 words', maxTokens: 3000 };
    const wordCount = paceConfig.words;
    const maxTokens = paceConfig.maxTokens;

    // Build prompt parts to avoid nested template string issues
    const tropesPart = tropes.length ? '- Story Tropes: ' + tropes.join(', ') + '\n' : '';
    const tonePart = tone.length ? '- Tone/Mood: ' + tone.join(', ') + '\n' : '';
    const charactersPart = characters.length ? '- Character Types: ' + characters.join(', ') + '\n' : '';
    const settingPart = setting.length ? '- Setting: ' + setting.join(', ') + '\n' : '';
    const orientationPart = orientation.length ? '- Relationship Dynamic: ' + orientation.join(', ') + '\n' : '';
    const customInputPart = customInput ? '\nAdditional Instructions: ' + customInput + '\n' : '';

    const prompt = 'Write a captivating ' + wordCount + ' story with the following elements:\n\n' +
      tropesPart + tonePart + charactersPart + settingPart + orientationPart +
      '- Spiciness Level: ' + spiciness + '\n' +
      customInputPart +
      'CRITICAL FORMATTING RULES - MUST FOLLOW:\n' +
      '1. DO NOT use markdown symbols (hash, asterisk, or any other markdown characters)\n' +
      '2. DO NOT use hash symbols anywhere\n' +
      '3. Start with a clear title on first line (no symbols)\n' +
      '4. DO NOT include chapter headings or "Chapter X:" format\n' +
      '5. Write in clean, beautiful prose\n' +
      '6. Use proper paragraph breaks (double line breaks between paragraphs)\n' +
      '7. No extra blank spaces or empty lines\n' +
      '8. Use **text** format only for bold emphasis within paragraphs\n\n' +
      'Guidelines:\n' +
      '- Create compelling, well-developed characters\n' +
      '- Build tension and emotional depth\n' +
      '- Include vivid descriptions and dialogue\n' +
      '- Maintain appropriate spiciness level (' + spiciness + ')\n' +
      '- Write in an engaging, immersive style\n' +
      '- Target length: ' + wordCount + '\n\n' +
      'IMPORTANT: Write in plain text format. NO chapter headings. Start directly with the story title on the first line.\n\n' +
      'Begin the story now:';

    // 7. Generate story with OpenAI
    console.log('Step 6: Generating story with OpenAI...');
    console.log('User ID:', user.id);
    console.log('OpenAI API Key present:', !!process.env.OPENAI_API_KEY);
    console.log('OpenAI API Key length:', process.env.OPENAI_API_KEY?.length || 0);
    
    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ OpenAI API Key is missing!');
      // Refund credit
      try {
        await authenticatedSupabase.rpc('add_user_credits', {
          p_user_id: user.id,
          p_credits: CREDIT_COSTS.storyGeneration,
          p_description: 'OpenAI API key missing - refund'
        } as any);
      } catch (refundError) {
        console.error('Failed to refund credit:', refundError);
      }
      return NextResponse.json(
        { 
          error: 'OpenAI API key is not configured',
          details: 'Please contact support to configure the API key'
        },
        { status: 500 }
      );
    }
    
    let storyContent: string | undefined;
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini', // Use gpt-4o-mini for cost-effectiveness
        messages: [
          {
            role: 'system',
            content: 'You are a skilled creative writer who crafts engaging, emotionally resonant stories. Write stories in clean, beautiful plain text format. Start with a clear title on the first line. Write engaging, well-formatted prose with proper paragraph breaks. No chapter headings. No extra spaces or blank lines. Use **text** for emphasis within paragraphs only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8, // More creative
        max_tokens: maxTokens, // Optimized based on story length/pace
      });

      storyContent = completion.choices[0]?.message?.content || undefined;
      const generationTime = Date.now() - startTime;
      console.log('✅ OpenAI response received');
      console.log('Content length:', storyContent?.length || 0);
      console.log('Generation time:', generationTime, 'ms');
    } catch (openaiError: any) {
      console.error('OpenAI API error:', openaiError);
      console.error('OpenAI error details:', {
        message: openaiError?.message,
        status: openaiError?.status,
        code: openaiError?.code
      });
      
      // Refund credit if OpenAI call failed
      try {
        await authenticatedSupabase.rpc('add_user_credits', {
          p_user_id: user.id,
          p_credits: CREDIT_COSTS.storyGeneration,
          p_description: 'OpenAI API error - refund'
        } as any);
      } catch (refundError) {
        console.error('Failed to refund credit after OpenAI error:', refundError);
      }

      if (openaiError?.status === 429) {
        return NextResponse.json(
          { error: 'API rate limit reached. Please try again in a moment.' },
          { status: 429 }
        );
      }

      if (openaiError?.status === 401) {
        return NextResponse.json(
          { error: 'OpenAI API key is invalid. Please contact support.' },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Failed to generate story content',
          details: openaiError?.message || 'OpenAI API error'
        },
        { status: 500 }
      );
    }

    if (!storyContent) {
      // Refund credit if generation failed
      await (authenticatedSupabase.rpc as any)('add_user_credits', {
        p_user_id: user.id,
        p_credits: CREDIT_COSTS.storyGeneration,
        p_description: 'Story generation failed - refund'
      } as any);

      return NextResponse.json(
        { error: 'Failed to generate story content' },
        { status: 500 }
      );
    }

    // 8. Extract title from content (no separate API call for faster generation)
    const generatedTitle = extractTitle(storyContent);
    console.log('Title extracted:', generatedTitle?.substring(0, 50));

    // Format and beautify the story content
    const formattedContent = beautifyStory(storyContent);
    const storyExcerpt = extractExcerpt(formattedContent, 200);

    // Calculate word count and reading time
    const calculatedWordCount = formattedContent.split(/\s+/).filter(word => word.length > 0).length;
    const calculatedReadingTime = Math.ceil(calculatedWordCount / 200); // Average reading speed: 200 words per minute

    // 9. Save story to database
    console.log('Step 7: Saving story to database...');
    console.log('Story data:', {
      title_length: generatedTitle?.length || 0,
      content_length: formattedContent?.length || 0,
      word_count: calculatedWordCount,
      reading_time: calculatedReadingTime
    });
    
    // Use authenticated client for RLS policy to work correctly
    const { data: story, error: storyError } = await authenticatedSupabase
      .from('stories')
      .insert({
        user_id: user.id,
        title: generatedTitle,
        content: formattedContent,
        excerpt: storyExcerpt || null,
        prompt_tropes: tropes || [],
        prompt_tone: tone || [],
        prompt_characters: characters || [],
        prompt_setting: setting || [],
        prompt_orientation: orientation || [],
        prompt_pace: pace || null,
        prompt_spiciness: spiciness || null,
        prompt_custom_input: customInput || null,
        status: 'draft', // Save as draft initially
        is_public: false,
        is_featured: false,
        is_deleted: false,
        word_count: calculatedWordCount,
        reading_time: calculatedReadingTime,
        language: 'en',
        ai_model: 'gpt-4o-mini',
        tags: [],
        categories: [],
        views: 0,
        likes: 0,
        bookmarks: 0,
        shares: 0,
        downloads: 0,
        comments_count: 0
      } as any)
      .select()
      .single();

    if (storyError || !story) {
      console.error('Failed to save story:', storyError);
      console.error('Story data that failed to save:', {
        user_id: user.id,
        title: generatedTitle?.substring(0, 50),
        content_length: formattedContent?.length,
        excerpt_length: storyExcerpt?.length
      });
      
      // Refund credit if save failed
      try {
        await (authenticatedSupabase.rpc as any)('add_user_credits', {
          p_user_id: user.id,
          p_credits: CREDIT_COSTS.storyGeneration,
          p_description: 'Story save failed - refund'
        } as any);
      } catch (refundError) {
        console.error('Failed to refund credit:', refundError);
      }

      return NextResponse.json(
        { 
          error: 'Failed to save story',
          details: storyError?.message || 'Database error. Please try again.',
          code: storyError?.code || 'UNKNOWN_ERROR'
        },
        { status: 500 }
      );
    }

    // Type assertion for story
    const savedStory = story as Story;

    // 10. Update user stats
    await authenticatedSupabase
      .from('user_profiles')
      // @ts-ignore - TypeScript inference issue with Supabase Database types
      .update({
        stories_generated: (userProfile.stories_generated || 0) + 1
      })
      .eq('id', user.id);

    // 11. Return success
    const totalTime = Date.now() - startTime;
    console.log('✅ Story saved successfully');
    console.log('Story ID:', savedStory.id);
    console.log('Total generation time:', totalTime, 'ms');
    console.log('=== STORY GENERATION COMPLETED ===');
    
    return NextResponse.json({
      success: true,
      story: {
        id: savedStory.id,
        title: savedStory.title,
        content: savedStory.content,
        excerpt: savedStory.excerpt,
        word_count: savedStory.word_count || calculatedWordCount,
        reading_time: savedStory.reading_time || calculatedReadingTime,
        created_at: savedStory.created_at
      },
      credits_remaining: userProfile.credits - CREDIT_COSTS.storyGeneration,
      message: 'Story generated successfully!'
    });

  } catch (error: any) {
    console.error('Story generation error:', error);
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack,
      status: error?.status,
      code: error?.code,
      name: error?.name
    });

    // Check if it's an OpenAI API error
    if (error?.status === 429) {
      return NextResponse.json(
        { 
          error: 'API rate limit reached. Please try again in a moment.',
          details: error?.message || 'Rate limit exceeded'
        },
        { status: 429 }
      );
    }

    if (error?.status === 401) {
      return NextResponse.json(
        { 
          error: 'OpenAI API key is invalid. Please contact support.',
          details: error?.message || 'Authentication failed'
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate story. Please try again.',
        details: error?.message || 'An unexpected error occurred',
        code: error?.code || 'UNKNOWN_ERROR'
      },
      { status: 500 }
    );
  }
}

// GET method to check generation status
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabase.auth.getUser(token);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid authentication' },
        { status: 401 }
      );
    }

    // Create authenticated Supabase client for RLS policies
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    const authenticatedSupabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Get user's current credits
    const { data: profile } = await authenticatedSupabase
      .from('user_profiles')
      .select('credits, subscription_plan, stories_generated')
      .eq('id', user.id)
      .single();

    // Type assertion for profile
    const userProfileData = profile as Pick<UserProfile, 'credits' | 'subscription_plan' | 'stories_generated'> | null;

    return NextResponse.json({
      credits: userProfileData?.credits || 0,
      subscription_plan: userProfileData?.subscription_plan || 'free',
      stories_generated: userProfileData?.stories_generated || 0,
      can_generate: (userProfileData?.credits || 0) >= CREDIT_COSTS.storyGeneration
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch generation status' },
      { status: 500 }
    );
  }
}

