# OpenAI API Setup Guide

## Environment Variables Required

Create a `.env.local` file in the root of your project with the following:

```
OPENAI_API_KEY=your_openai_api_key_here
```

## How to Get Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Click "Create new secret key"
5. Copy the key and paste it in your `.env.local` file

## Important Notes

- Never commit your `.env.local` file to version control
- The app uses GPT-4o-mini model for cost-effective story generation
- Make sure your OpenAI account has sufficient credits
- The API has rate limits, so implement proper error handling

## Cost Estimation

- GPT-4o-mini: ~$0.0015 per 1K tokens
- A typical story generation uses ~1000-2000 tokens
- Cost per story: ~$0.002-0.003

## Testing the Integration

1. Set up your API key
2. Run the development server: `npm run dev`
3. Go to `/create` page
4. Fill out all the story options
5. Click "Generate Story"
6. The story should be generated using OpenAI's API instead of the template
