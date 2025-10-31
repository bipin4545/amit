// Utility functions for SEO-friendly URLs and slugs

export function generateSlug(title: string, existingSlugs: string[] = []): string {
  let baseSlug = title
    .toLowerCase()
    .trim()
    // Replace spaces and special characters with hyphens
    .replace(/[^\w\s-]/g, '') // Remove special characters except hyphens and spaces
    .replace(/[\s_-]+/g, '-') // Replace spaces, underscores, and multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens

  // Ensure uniqueness by adding number suffix if needed
  let slug = baseSlug;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export function createStoryUrl(title: string, existingSlugs: string[] = []): string {
  const slug = generateSlug(title, existingSlugs);
  return `/story/${slug}`;
}

export function createStoryUrlWithId(id: number | string, title: string): string {
  const slug = generateSlug(title);
  return `/story/${id}/${slug}`;
}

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

export function findStoryBySlug(stories: any[], slug: string): any {
  return stories.find(story => {
    const storySlug = generateSlug(story.title);
    return storySlug === slug;
  });
}
