/**
 * Story Formatting Utility
 * Cleans and beautifies AI-generated stories
 */

/**
 * Formats a story by:
 * - Removing markdown symbols (#, *, etc.)
 * - Removing extra blank spaces
 * - Making headings and chapters bold
 * - Cleaning up text formatting
 */
export function formatStory(story: string): string {
  if (!story || typeof story !== 'string') {
    return story;
  }

  let formatted = story;

  // Step 1: Extract and format title (if exists)
  // Look for markdown title patterns: # Title or ## Title or **Title**
  const titleMatch = formatted.match(/^#+\s*\*{0,2}(.+?)\*{0,2}\s*$/m);
  let title = '';
  if (titleMatch) {
    title = titleMatch[1].trim();
    // Remove the title line from story
    formatted = formatted.replace(/^#+\s*\*{0,2}.+?\*{0,2}\s*$/m, '');
  }

  // Step 2: Remove all markdown hash symbols (#)
  formatted = formatted.replace(/^#+\s*/gm, '');

  // Step 3: Convert chapter headings to bold format
  // Pattern: "Chapter X: Title" or "## Chapter X: Title"
  formatted = formatted.replace(
    /^(Chapter\s+\d+[:\-]?\s*.+?)$/gmi,
    '**$1**'
  );

  // Step 4: Convert other headings to bold (lines that look like headings)
  // Lines that are short, all caps, or end with colon
  formatted = formatted.replace(
    /^([A-Z][A-Z\s]{2,50}[:\-]?)$/gm,
    (match) => {
      // Only convert if it looks like a heading (not regular text)
      if (match.length < 60 && (match.includes(':') || match.match(/^[A-Z\s]+$/))) {
        return `**${match.trim()}**`;
      }
      return match;
    }
  );

  // Step 5: Remove standalone asterisks (*) but keep bold markers (**text**)
  // First, protect existing bold markers
  formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '{{BOLD_START}}$1{{BOLD_END}}');
  
  // Remove all remaining asterisks
  formatted = formatted.replace(/\*/g, '');
  
  // Restore bold markers
  formatted = formatted.replace(/\{\{BOLD_START\}\}/g, '**');
  formatted = formatted.replace(/\{\{BOLD_END\}\}/g, '**');

  // Step 6: Remove extra blank lines (more than 2 consecutive newlines)
  formatted = formatted.replace(/\n{3,}/g, '\n\n');

  // Step 7: Remove trailing spaces from each line
  formatted = formatted.replace(/[ \t]+$/gm, '');

  // Step 8: Remove leading spaces from each line (except indentation)
  formatted = formatted.replace(/^[ \t]+/gm, '');

  // Step 9: Clean up multiple spaces (more than 1 space becomes 1 space)
  formatted = formatted.replace(/[ ]{2,}/g, ' ');

  // Step 10: Ensure proper spacing around bold text
  formatted = formatted.replace(/\*\*([^*]+)\*\*/g, (match, text) => {
    // Add space before bold if needed
    const before = match;
    return `**${text.trim()}**`;
  });

  // Step 11: Add title back at the top if we extracted one
  if (title) {
    formatted = `**${title}**\n\n${formatted.trim()}`;
  }

  // Step 12: Final cleanup - remove any remaining markdown artifacts
  formatted = formatted
    .replace(/^[-*+]\s+/gm, '') // Remove list markers
    .replace(/^\d+\.\s+/gm, '') // Remove numbered list markers
    .replace(/`([^`]+)`/g, '$1') // Remove code backticks
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Remove markdown links
    .replace(/_{2,}/g, '') // Remove underscores
    .replace(/={3,}/g, '') // Remove equals signs
    .replace(/-{3,}/g, '') // Remove multiple dashes
    .trim();

  // Step 13: Ensure proper paragraph spacing
  formatted = formatted.replace(/\n\n\n+/g, '\n\n');

  return formatted.trim();
}

/**
 * Extracts title from story if present
 */
export function extractTitle(story: string): string {
  if (!story) return 'Untitled Story';

  // Try to find title in various formats
  const patterns = [
    /^#+\s*\*{0,2}(.+?)\*{0,2}\s*$/m, // # Title or ## Title
    /^\*\*(.+?)\*\*\s*$/m, // **Title**
    /^(.{10,60})\n\n/m, // First line that looks like title
  ];

  for (const pattern of patterns) {
    const match = story.match(pattern);
    if (match && match[1]) {
      const title = match[1].trim();
      if (title.length > 5 && title.length < 100) {
        return title.replace(/[#*]/g, '').trim();
      }
    }
  }

  return 'Untitled Story';
}

/**
 * Extracts excerpt/preview from story
 */
export function extractExcerpt(story: string, maxLength: number = 200): string {
  if (!story) return '';

  // Remove title and formatting
  let text = story
    .replace(/^#+\s*.+?\n\n?/m, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/[#*]/g, '')
    .trim();

  // Get first paragraph or first N characters
  const firstParagraph = text.split('\n\n')[0];
  if (firstParagraph.length <= maxLength) {
    return firstParagraph;
  }

  // Truncate to maxLength
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Beautifies story with proper formatting
 */
export function beautifyStory(story: string): string {
  let beautified = formatStory(story);

  // Ensure chapters are properly formatted
  beautified = beautified.replace(
    /(\*\*Chapter\s+(\d+)[:\-]?\s*(.+?)\*\*)/gi,
    (match, full, num, title) => {
      const cleanTitle = title ? title.trim() : '';
      return `\n\n**Chapter ${num}${cleanTitle ? ': ' + cleanTitle : ''}**\n\n`;
    }
  );

  // Ensure main title is at the top and bold
  if (!beautified.startsWith('**')) {
    const firstLine = beautified.split('\n')[0];
    if (firstLine.length < 100 && !firstLine.includes('.')) {
      beautified = `**${firstLine}**\n\n${beautified.substring(firstLine.length).trim()}`;
    }
  }

  // Final spacing cleanup
  beautified = beautified
    .replace(/\n{4,}/g, '\n\n\n')
    .replace(/^\s+/gm, '')
    .replace(/\s+$/gm, '')
    .trim();

  return beautified;
}

