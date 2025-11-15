import { NextRequest, NextResponse } from 'next/server';
import { beautifyStory, extractTitle, extractExcerpt } from '@/lib/story-formatter';

export async function POST(request: NextRequest) {
  try {
    // Check if OpenAI API key is available
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const {
      tropes,
      tone,
      characters,
      setting,
      orientation,
      pace,
      spiciness,
      customInput
    } = await request.json();

    // Validate required fields
    if (!tropes || !tone || !characters || !setting || !orientation || !pace || !spiciness) {
      return NextResponse.json(
        { error: 'Missing required story parameters' },
        { status: 400 }
      );
    }

    // Create the prompt for OpenAI
    const prompt = `Write a compelling romance story based on these specifications:

Story Elements:
- Romance/Trope: ${Array.isArray(tropes) ? tropes.join(', ') : tropes}
- Tone: ${Array.isArray(tone) ? tone.join(', ') : tone}
- Characters: ${Array.isArray(characters) ? characters.join(', ') : characters}
- Setting: ${Array.isArray(setting) ? setting.join(', ') : setting}
- Orientation: ${Array.isArray(orientation) ? orientation.join(', ') : orientation}
- Pace: ${pace}
- Spiciness Level: ${spiciness}
${customInput ? `- Additional Details: ${customInput}` : ''}

**CRITICAL FORMATTING RULES - MUST FOLLOW:**
1. DO NOT use markdown symbols (#, *, backtick, etc.)
2. DO NOT use hash symbols (#) anywhere
3. DO NOT use asterisks (*) for formatting
4. Start with a clear title on first line (no symbols)
5. Use "Chapter 1: Title" format for chapters (plain text, no symbols)
6. Write in clean, beautiful prose
7. Use proper paragraph breaks (double line breaks)
8. No extra blank spaces or empty lines
9. Make headings clear but without markdown

**EXAMPLE STRUCTURE (NO MARKDOWN SYMBOLS):**
Whispers of the Heart

Chapter 1: The Unexpected Meeting
[Story content here with proper paragraphs]

Chapter 2: Sparks Fly
[Story content continues]

Please write an engaging, well-structured romance story that incorporates all these elements naturally. The story should be appropriate for the specified spiciness level and follow the chosen tropes and tone. Make it emotionally compelling with good character development and a satisfying romantic arc.

**IMPORTANT**: Write in plain text format. NO markdown symbols (#, *, backtick). Use clear chapter headings like "Chapter 1: Title" without any symbols.

Story length should match the pace specification: ${pace}`;

    // Call OpenAI API directly using fetch
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a skilled romance novelist. Write stories in clean, beautiful plain text format. DO NOT use markdown symbols (#, *, `). Start with a clear title on the first line. Use "Chapter 1: Title" format for chapters. Write engaging, well-formatted prose with proper paragraph breaks. No extra spaces or blank lines.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: getMaxTokensForPace(pace),
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const story = data.choices?.[0]?.message?.content;

    if (!story) {
      throw new Error('No story generated');
    }

    // Format and beautify the story
    let processedStory = beautifyStory(story);

    return NextResponse.json({
      story: processedStory,
      usage: data.usage,
      model: data.model
    });

  } catch (error) {
    console.error('OpenAI API Error:', error);

    if (error instanceof Error) {
      // Handle specific OpenAI errors
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'OpenAI API key not configured' },
          { status: 500 }
        );
      }

      if (error.message.includes('quota') || error.message.includes('billing')) {
        return NextResponse.json(
          { error: 'OpenAI API quota exceeded' },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to generate story: ' + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// Helper function to determine token limits based on pace
function getMaxTokensForPace(pace: string): number {
  switch (pace) {
    case 'Quick Read (500-1000 words)':
      return 1500; // ~750-1000 words
    case 'Medium Story (1000-2000 words)':
      return 3000; // ~1500-2000 words
    case 'Long Story (2000-3000 words)':
      return 4500; // ~2250-3000 words
    case 'Epic Tale (3000+ words)':
      return 6000; // ~3000+ words
    default:
      return 3000;
  }
}
