/**
 * Story Formatting Utility
 * Removes markdown symbols and beautifies story content
 * Extracts titles and excerpts for clean display
 */

/**
 * Main story beautification function
 * Removes all markdown symbols and beautifies story content
 */
export function beautifyStory(content: string): string {
  if (!content) return '';

  let story = content;

  // 1. Remove all hash symbols (#)
  story = story.replace(/#/g, '');

  // 2. Remove markdown links [text](url)
  story = story.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // 3. Remove list markers (-, *, 1.)
  story = story.replace(/^[-*]\s*/gm, '');
  story = story.replace(/^\d+\.\s*/gm, '');

  // 4. Remove chapter headings (Chapter X: Title format)
  story = story.replace(/^Chapter\s+\d+:\s*.*/gm, '');

  // 5. Clean up extra blank lines (more than 2 consecutive)
  story = story.replace(/\n{3,}/g, '\n\n');

  // 6. Remove trailing spaces from each line
  story = story.replace(/[ \t]+$/gm, '');

  // 7. Remove multiple spaces (replace with single space)
  story = story.replace(/ {2,}/g, ' ');

  // 8. Remove standalone asterisks (but keep **text** for bold)
  story = story.replace(/^\*\s*/gm, '');

  // 9. Ensure proper paragraph spacing (add extra line breaks between paragraphs)
  story = story.replace(/\n\n+/g, '\n\n\n');

  // 10. Clean up any remaining markdown artifacts
  story = story.replace(/```[\s\S]*?```/g, ''); // Remove code blocks
  story = story.replace(/`([^`]+)`/g, '$1'); // Remove inline code

  // 11. Extract and bold the title
  const titleMatch = story.match(/^([^\n]+)(\n\n)/);
  if (titleMatch) {
    const title = titleMatch[1].trim();
    const restOfStory = story.substring(titleMatch[0].length);
    story = `**${title}**\n\n${restOfStory}`;
  }

  return story.trim();
}

/**
 * Extract title from story content
 * Looks for the first line that could be a title
 */
export function extractTitle(content: string): string | null {
  if (!content) return null;

  const lines = content.split('\n').map(line => line.trim()).filter(line => line);

  // Look for the first non-empty line that could be a title
  for (const line of lines) {
    // Skip if it looks like a chapter heading
    if (line.toLowerCase().includes('chapter')) continue;

    // Skip if it's too short (likely not a title)
    if (line.length < 3) continue;

    // Skip if it contains too many common words (likely not a title)
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = line.toLowerCase().split(' ').filter(word => word.length > 2);
    const commonWordCount = words.filter(word => commonWords.includes(word)).length;

    if (commonWordCount / words.length > 0.7) continue; // Too many common words

    // This looks like a title
    return line;
  }

  return null;
}

/**
 * Extract excerpt from story content
 * Creates a preview of the specified length
 */
export function extractExcerpt(content: string, maxLength: number = 200): string | null {
  if (!content) return null;

  // Remove title if present (first line if it looks like a title)
  let excerptContent = content;
  const lines = content.split('\n').map(line => line.trim());

  // Check if first line looks like a title (not starting with chapter, reasonable length)
  if (lines.length > 1 &&
      !lines[0].toLowerCase().includes('chapter') &&
      lines[0].length > 5 &&
      lines[0].length < 100) {
    // Remove the title line and any blank lines after it
    excerptContent = lines.slice(1).join('\n').trim();
  }

  // Clean the content for excerpt
  const cleaned = beautifyStory(excerptContent);

  // Get first meaningful paragraph
  const paragraphs = cleaned.split('\n\n').filter(p => p.trim());

  if (paragraphs.length === 0) return null;

  // Take first paragraph or truncate to max length
  let excerpt = paragraphs[0].trim();

  if (excerpt.length > maxLength) {
    excerpt = excerpt.substring(0, maxLength - 3) + '...';
  }

  return excerpt;
}

/**
 * Legacy function for backwards compatibility
 * @deprecated Use beautifyStory instead
 */
export function formatStory(content: string): string {
  return beautifyStory(content);
}
