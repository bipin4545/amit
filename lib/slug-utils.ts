// Utility functions for SEO-friendly URLs and slugs

// Common stop words to remove for better SEO
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the', 'to', 'was', 'will', 'with'
]);

// Character mapping for better slug generation
const CHAR_MAP: { [key: string]: string } = {
  'à': 'a',
  'á': 'a',
  'â': 'a',
  'ã': 'a',
  'ä': 'a',
  'å': 'a',
  'æ': 'ae',
  'ç': 'c',
  'è': 'e',
  'é': 'e',
  'ê': 'e',
  'ë': 'e',
  'ì': 'i',
  'í': 'i',
  'î': 'i',
  'ï': 'i',
  'ð': 'd',
  'ñ': 'n',
  'ò': 'o',
  'ô': 'o',
  'õ': 'o',
  'ö': 'o',
  'ø': 'o',
  'ù': 'u',
  'ú': 'u',
  'û': 'u',
  'ü': 'u',
  'ý': 'y',
  'ÿ': 'y',
  'þ': 'th',
  'ß': 'ss',
  'ś': 's',
  'ş': 's',
  'ș': 's',
  'ț': 't',
  'ź': 'z',
  'ż': 'z',
  'ž': 'z',
  'ą': 'a',
  'ć': 'c',
  'ę': 'e',
  'ł': 'l',
  'ń': 'n'
};

export interface SlugOptions {
  maxLength?: number;
  removeStopWords?: boolean;
  separator?: string;
  lowercase?: boolean;
  preserveNumbers?: boolean;
}

/**
 * Generate an SEO-friendly slug from text
 */
export function generateSlug(
  title: string,
  existingSlugs: string[] = [],
  options: SlugOptions = {}
): string {
  const {
    maxLength = 60,
    removeStopWords = true,
    separator = '-',
    lowercase = true,
    preserveNumbers = true
  } = options;

  if (!title || typeof title !== 'string') {
    return '';
  }

  let slug = title;

  // Normalize Unicode characters
  slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Apply character mapping
  slug = slug.split('').map(char => CHAR_MAP[char] || char).join('');

  // Convert to lowercase if requested
  if (lowercase) {
    slug = slug.toLowerCase();
  }

  // Remove HTML tags
  slug = slug.replace(/<[^>]*>/g, '');

  // Replace special characters with spaces, keep numbers if requested
  const numberPattern = preserveNumbers ? '' : '0-9';
  slug = slug.replace(new RegExp(`[^a-z\\s${numberPattern}${separator}]`, 'g'), ' ');

  // Split into words and filter
  let words = slug.split(/\s+/).filter(word => word.length > 0);

  // Remove stop words if requested
  if (removeStopWords) {
    words = words.filter(word => !STOP_WORDS.has(word.toLowerCase()));
  }

  // Join with separator
  slug = words.join(separator);

  // Remove multiple consecutive separators
  slug = slug.replace(new RegExp(`${separator}+`, 'g'), separator);

  // Remove leading/trailing separators
  slug = slug.replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), '');

  // Limit length
  if (slug.length > maxLength) {
    slug = slug.substring(0, maxLength);
    // Try to cut at word boundary
    const lastSeparatorIndex = slug.lastIndexOf(separator);
    if (lastSeparatorIndex > maxLength * 0.7) {
      slug = slug.substring(0, lastSeparatorIndex);
    }
    // Remove trailing separator
    slug = slug.replace(new RegExp(`${separator}$`), '');
  }

  // Ensure minimum length and fallback
  if (!slug || slug.length < 2) {
    slug = `story-${Date.now().toString(36)}`;
  }

  // Ensure uniqueness
  return ensureUniqueSlug(slug, existingSlugs, separator);
}

/**
 * Ensure slug uniqueness by adding numeric suffix if needed
 */
function ensureUniqueSlug(baseSlug: string, existingSlugs: string[], separator = '-'): string {
  if (!existingSlugs.includes(baseSlug)) {
    return baseSlug;
  }

  let counter = 1;
  let uniqueSlug = baseSlug;

  while (existingSlugs.includes(uniqueSlug)) {
    uniqueSlug = `${baseSlug}${separator}${counter}`;
    counter++;

    // Prevent infinite loops
    if (counter > 1000) {
      uniqueSlug = `${baseSlug}${separator}${Date.now().toString(36)}`;
      break;
    }
  }

  return uniqueSlug;
}

/**
 * Generate slug from title with optimized SEO settings
 */
export function generateSEOSlug(title: string, existingSlugs: string[] = []): string {
  return generateSlug(title, existingSlugs, {
    maxLength: 50,
    removeStopWords: true,
    separator: '-',
    lowercase: true,
    preserveNumbers: true
  });
}

/**
 * Create story URL from title
 */
export function createStoryUrl(title: string, existingSlugs: string[] = []): string {
  const slug = generateSEOSlug(title, existingSlugs);
  return `/story/${slug}`;
}

/**
 * Create story URL with ID (for numeric IDs)
 */
export function createStoryUrlWithId(id: number | string, title: string): string {
  const slug = generateSEOSlug(title);
  return `/story/${id}/${slug}`;
}

/**
 * Parse story URL to extract ID and slug
 */
export function parseStoryUrl(url: string): { id?: string; slug: string } {
  // Remove leading slash and split by '/'
  const parts = url.replace(/^\/+|\/+$/g, '').split('/');

  if (parts.length >= 2 && parts[0] === 'story') {
    if (parts.length === 2) {
      // /story/[slug] format
      return { slug: parts[1] };
    } else if (parts.length >= 3) {
      // /story/[id]/[slug] format
      const slug = parts.slice(2).join('/');
      return { id: parts[1], slug };
    }
  }

  return { slug: '' };
}

/**
 * Find story by slug from array of stories (legacy function, now uses flexible finder)
 */
export function findStoryBySlug(stories: any[], slug: string): any {
  return findStoryByFlexibleSlug(stories, slug);
}

/**
 * Validate if a string is a valid slug
 */
export function isValidSlug(slug: string): boolean {
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug) && slug.length >= 2 && slug.length <= 100;
}

/**
 * Clean and normalize existing slug
 */
export function normalizeSlug(slug: string): string {
  return generateSlug(slug.replace(/-/g, ' '), [], {
    maxLength: 100,
    removeStopWords: false,
    preserveNumbers: true
  });
}

/**
 * Generate multiple slug variations for fallbacks
 */
export function generateSlugVariations(title: string): string[] {
  const variations = [];

  // Standard SEO slug
  variations.push(generateSEOSlug(title));

  // Without stop word removal
  variations.push(generateSlug(title, [], { removeStopWords: false }));

  // Shorter version
  variations.push(generateSlug(title, [], { maxLength: 30 }));

  // With numbers preserved but no stop words
  variations.push(generateSlug(title, [], {
    removeStopWords: false,
    preserveNumbers: true,
    maxLength: 40
  }));

  // Legacy simple slug (old method)
  const legacySlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  variations.push(legacySlug);

  return [...new Set(variations)]; // Remove duplicates
}

/**
 * Find story by flexible slug matching (handles old and new formats)
 */
export function findStoryByFlexibleSlug(stories: any[], slug: string): any {
  // First try exact slug match
  let story = stories.find(story => story.slug === slug);
  if (story) return story;

  // Try ID match (if slug is actually an ID)
  story = stories.find(story => story.id?.toString() === slug);
  if (story) return story;

  // If no exact match, try to find story by title-based slug generation
  // This handles cases where slugs were regenerated
  for (const story of stories) {
    if (story.title) {
      const titleSlugs = generateSlugVariations(story.title);
      if (titleSlugs.includes(slug)) {
        return story;
      }
    }
  }

  return null;
}

/**
 * Generate comprehensive slug search conditions for database queries
 */
export function generateSlugSearchConditions(slug: string): string[] {
  const conditions = [];

  // Exact slug match - PRIMARY
  conditions.push(`slug.eq.${slug}`);

  // ID match (if slug looks like an ID)
  if (/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(slug)) {
    // UUID format
    conditions.push(`id.eq.${slug}`);
  } else if (/^\d+$/.test(slug)) {
    // Numeric ID
    conditions.push(`id.eq.${slug}`);
  }

  // Only add ONE variation for backward compatibility - very specific case
  // This is mainly for cases where slug format changed historically
  const titleFromSlug = slug.replace(/-/g, ' ');
  const standardSlug = generateSEOSlug(titleFromSlug);
  if (standardSlug !== slug && standardSlug.length > 3) {
    conditions.push(`slug.eq.${standardSlug}`);
  }

  return [...new Set(conditions)]; // Remove duplicates
}
