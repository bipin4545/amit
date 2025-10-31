import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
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
- Romance/Trope: ${tropes.join(', ')}
- Tone: ${tone.join(', ')}
- Characters: ${characters.join(', ')}
- Setting: ${setting.join(', ')}
- Orientation: ${orientation.join(', ')}
- Pace: ${pace}
- Spiciness Level: ${spiciness}
${customInput ? `- Additional Details: ${customInput}` : ''}

Please write an engaging, well-structured romance story that incorporates all these elements naturally. The story should be appropriate for the specified spiciness level and follow the chosen tropes and tone. Make it emotionally compelling with good character development and a satisfying romantic arc.

Format the story with:
1. A captivating title
2. Chapter breaks where appropriate
3. Natural dialogue and descriptions
4. A satisfying romantic conclusion

Story length should match the pace specification: ${pace}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Using cost-effective model
      messages: [
        {
          role: 'system',
          content: 'You are a skilled romance novelist who creates engaging, emotionally compelling stories. You understand various romance tropes, character dynamics, and can write stories at different heat levels while maintaining excellent storytelling.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: getMaxTokensForPace(pace),
      temperature: 0.8, // Creative but consistent
    });

    const story = completion.choices[0]?.message?.content;

    if (!story) {
      throw new Error('No story generated');
    }

    return NextResponse.json({
      story,
      usage: completion.usage,
      model: completion.model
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
