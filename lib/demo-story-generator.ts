/**
 * Demo Story Generator
 * Generates stories without OpenAI API key (for testing/development)
 */

export interface StoryParams {
  tropes: string[];
  tone: string[];
  characters: string[];
  setting: string[];
  orientation: string[];
  pace: string;
  spiciness: string;
  customInput?: string;
}

/**
 * Generate a demo story based on user parameters
 */
export function generateDemoStory(params: StoryParams): string {
  const {
    tropes = [],
    tone = [],
    characters = [],
    setting = [],
    orientation = [],
    pace = 'Medium Story (1000-2000 words)',
    spiciness = 'Moderate',
    customInput = ''
  } = params;

  // Extract first values for story
  const mainTrope = tropes[0] || 'Forbidden Love';
  const mainTone = tone[0] || 'Romantic';
  const mainCharacter = characters[0] || 'Alpha Male';
  const mainSetting = setting[0] || 'Modern City';
  const mainOrientation = orientation[0] || 'Heterosexual (M/F)';

  // Generate story title
  const title = generateTitle(mainTrope, mainTone, mainSetting);

  // Generate story content
  const story = generateStoryContent({
    title,
    trope: mainTrope,
    tone: mainTone,
    character: mainCharacter,
    setting: mainSetting,
    orientation: mainOrientation,
    spiciness,
    customInput,
    pace
  });

  return story;
}

function generateTitle(trope: string, tone: string, setting: string): string {
  const titles = [
    `${trope} in ${setting}`,
    `Whispers of ${trope}`,
    `${setting} Secrets`,
    `The ${trope} Affair`,
    `${tone} ${trope}`,
    `Hidden ${trope}`,
    `${setting} Nights`,
    `Forbidden ${trope}`
  ];
  return titles[Math.floor(Math.random() * titles.length)];
}

function generateStoryContent(params: {
  title: string;
  trope: string;
  tone: string;
  character: string;
  setting: string;
  orientation: string;
  spiciness: string;
  customInput?: string;
  pace: string;
}): string {
  const { title, trope, tone, character, setting, orientation, spiciness, customInput, pace } = params;

  // Determine word count based on pace
  const wordCount = getWordCount(pace);
  const chapters = wordCount > 2000 ? 3 : wordCount > 1000 ? 2 : 1;

  let story = `${title}\n\n`;

  // Generate chapters
  for (let i = 1; i <= chapters; i++) {
    story += `Chapter ${i}: ${getChapterTitle(i, trope)}\n\n`;
    story += generateChapterContent(i, params, wordCount / chapters);
    story += '\n\n';
  }

  return story.trim();
}

function getChapterTitle(chapterNum: number, trope: string): string {
  const titles = [
    ['The Beginning', 'First Encounter', 'Unexpected Meeting'],
    ['Growing Closer', 'Sparks Fly', 'Deepening Connection'],
    ['The Climax', 'Revelation', 'Forever After']
  ];
  const chapterTitles = titles[chapterNum - 1] || ['The Story Continues'];
  return chapterTitles[Math.floor(Math.random() * chapterTitles.length)];
}

function generateChapterContent(
  chapterNum: number,
  params: any,
  targetWords: number
): string {
  const { trope, tone, character, setting, orientation, spiciness, customInput } = params;

  // Base content templates
  const introTemplates = [
    `The ${setting.toLowerCase()} was alive with energy as ${character.toLowerCase()} walked through the bustling streets. The ${tone.toLowerCase()} atmosphere seemed to whisper secrets of ${trope.toLowerCase()}, drawing them into a world they never expected to enter.`,
    `In the heart of ${setting.toLowerCase()}, where ${trope.toLowerCase()} stories were born, ${character.toLowerCase()} found themselves caught in a web of desire and intrigue. The ${tone.toLowerCase()} tension was palpable, electric currents dancing in the space between them.`,
    `The night in ${setting.toLowerCase()} held promises of ${trope.toLowerCase()}. ${character.toLowerCase()} felt the pull of something deeper, something that defied explanation. The ${tone.toLowerCase()} mood set the stage for what was to come.`
  ];

  const middleTemplates = [
    `As they drew closer, the connection between them deepened. Every glance, every touch, every word spoken in ${tone.toLowerCase()} tones added fuel to the fire that was ${trope.toLowerCase()}. The ${setting.toLowerCase()} around them seemed to fade away, leaving only the two of them in their own world.`,
    `The ${trope.toLowerCase()} dynamic between them was undeniable. In the ${setting.toLowerCase()}, where ${orientation.toLowerCase()} relationships were both celebrated and questioned, they found something rare and beautiful. The ${tone.toLowerCase()} nature of their connection made every moment precious.`,
    `Their ${trope.toLowerCase()} story unfolded with the intensity of ${tone.toLowerCase()} passion. The ${setting.toLowerCase()} provided the perfect backdrop for their ${orientation.toLowerCase()} relationship to blossom. Every interaction was charged with meaning, every moment building toward something greater.`
  ];

  const endingTemplates = [
    `The ${spiciness.toLowerCase()} level of their connection reached new heights. In the ${setting.toLowerCase()}, surrounded by the energy of ${trope.toLowerCase()}, they discovered that ${tone.toLowerCase()} love could be both gentle and intense. Their ${orientation.toLowerCase()} bond was unbreakable.`,
    `As their ${trope.toLowerCase()} story reached its peak, the ${tone.toLowerCase()} emotions they shared became overwhelming. The ${setting.toLowerCase()} witnessed their ${orientation.toLowerCase()} love story, a tale of ${character.toLowerCase()} finding their perfect match. The ${spiciness.toLowerCase()} passion between them was undeniable.`,
    `Their journey through ${trope.toLowerCase()} in ${setting.toLowerCase()} had been filled with ${tone.toLowerCase()} moments. The ${orientation.toLowerCase()} relationship they built was strong, passionate, and real. The ${spiciness.toLowerCase()} connection they shared was everything they had hoped for.`
  ];

  let content = '';

  if (chapterNum === 1) {
    content = introTemplates[Math.floor(Math.random() * introTemplates.length)];
  } else if (chapterNum === 2) {
    content = middleTemplates[Math.floor(Math.random() * middleTemplates.length)];
  } else {
    content = endingTemplates[Math.floor(Math.random() * endingTemplates.length)];
  }

  // Add custom input if provided
  if (customInput && chapterNum === 1) {
    content += ` ${customInput}`;
  }

  // Add more detail to reach target word count
  const currentWords = content.split(' ').length;
  if (currentWords < targetWords) {
    const additionalDetails = generateAdditionalContent(params);
    content += ` ${additionalDetails}`;
  }

  return content;
}

function generateAdditionalContent(params: any): string {
  const { setting, tone, character } = params;
  
  const details = [
    `The ${setting.toLowerCase()} had always been a place of mystery and romance. ${character.toLowerCase()} had never expected to find such a deep connection here, but life had a way of surprising them.`,
    `The ${tone.toLowerCase()} atmosphere seemed to wrap around them like a warm embrace. Every detail of the ${setting.toLowerCase()} reminded them of the journey they were on together.`,
    `In this ${setting.toLowerCase()}, where ${tone.toLowerCase()} stories were common, theirs felt unique. The way ${character.toLowerCase()} moved through the world, the way they connected, it was all part of something bigger.`
  ];

  return details[Math.floor(Math.random() * details.length)];
}

function getWordCount(pace: string): number {
  switch (pace) {
    case 'Quick Read (500-1000 words)':
      return 750;
    case 'Medium Story (1000-2000 words)':
      return 1500;
    case 'Long Story (2000-3000 words)':
      return 2500;
    case 'Epic Tale (3000+ words)':
      return 3500;
    default:
      return 1500;
  }
}

