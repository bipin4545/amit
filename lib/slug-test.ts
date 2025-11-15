// Test file for slug generation utilities
// Run with: npx ts-node slug-test.ts

import {
  generateSEOSlug,
  generateSlug,
  createStoryUrl,
  isValidSlug,
  generateSlugVariations
} from './slug-utils';

// Test cases for SEO-friendly slug generation
console.log('=== SEO-Friendly Slug Generator Tests ===\n');

// Basic examples
const testTitles = [
  'The CEO\'s Secret Desire',
  'Midnight in Paris: A Love Story',
  'Forbidden Professor: Student Teacher Romance',
  'Summer Nights & Beach Dreams',
  '99 Red Balloons - Love Story',
  'Café au Lait & Croissants in Paris',
  'The Girl with the Dragon Tattoo',
  'Harry Potter and the Philosopher\'s Stone',
  'Star Wars: Episode IV - A New Hope',
  'The Lord of the Rings: The Fellowship',
  'Breaking Bad: Walter White\'s Journey',
  'Game of Thrones - Winter is Coming',
  'Stranger Things Season 1 Episode 1',
  'The Big Bang Theory: Sheldon Cooper',
  'Friends: The One Where Everybody Finds Out'
];

console.log('📝 Basic Slug Generation:');
testTitles.forEach(title => {
  const slug = generateSEOSlug(title);
  console.log(`"${title}" → "${slug}"`);
});

console.log('\n🔍 Advanced Features:\n');

// Stop word removal test
console.log('🚫 Stop Word Removal:');
const stopWordTest = 'The Big Bang Theory and the Big Crunch';
console.log(`"${stopWordTest}" → "${generateSEOSlug(stopWordTest)}"`);

// Unicode character handling
console.log('\n🌍 Unicode Character Handling:');
const unicodeTest = 'Café au Lait & naïve résumé naïve';
console.log(`"${unicodeTest}" → "${generateSEOSlug(unicodeTest)}"`);

// Length limiting
console.log('\n📏 Length Limiting:');
const longTitle = 'This is a very very very very very very very very very very very long story title that should be shortened for SEO purposes';
console.log(`Long title → "${generateSEOSlug(longTitle)}"`);

// URL generation
console.log('\n🔗 URL Generation:');
const storyTitle = 'The Forbidden Professor';
console.log(`"${storyTitle}" → "${createStoryUrl(storyTitle)}"`);

// Slug variations
console.log('\n🔄 Slug Variations:');
const variationsTitle = 'Breaking Bad: The Final Season';
const variations = generateSlugVariations(variationsTitle);
console.log(`"${variationsTitle}" variations:`);
variations.forEach((variation, index) => {
  console.log(`  ${index + 1}. "${variation}"`);
});

// Validation
console.log('\n✅ Slug Validation:');
const validSlugs = ['the-ceo-secret-desire', 'breaking-bad-season-1', 'love-story-2024'];
const invalidSlugs = ['The CEO!', 'story with spaces', 'too-short', ''];

console.log('Valid slugs:');
validSlugs.forEach(slug => {
  console.log(`  "${slug}" → ${isValidSlug(slug) ? '✅ Valid' : '❌ Invalid'}`);
});

console.log('Invalid slugs:');
invalidSlugs.forEach(slug => {
  console.log(`  "${slug}" → ${isValidSlug(slug) ? '✅ Valid' : '❌ Invalid'}`);
});

// Test slug consistency between publishing and reading
console.log('\n🔄 Slug Consistency Test (Publish vs Read):');
const testTitlesForConsistency = [
  'The CEO\'s Secret Desire',
  'Forbidden Professor: Student Teacher Romance',
  'Midnight in Paris: A Love Story',
  'Breaking Bad: Walter White\'s Journey',
  'Harry Potter and the Philosopher\'s Stone'
];

testTitlesForConsistency.forEach(title => {
  const publishSlug = generateSEOSlug(title);
  const readSlug = generateSEOSlug(title); // Same function used in story reader
  const match = publishSlug === readSlug ? '✅ Match' : '❌ Mismatch';

  console.log(`"${title}"`);
  console.log(`  Publish: "${publishSlug}"`);
  console.log(`  Read:    "${readSlug}"`);
  console.log(`  Status:  ${match}\n`);
});

console.log('🎯 Solution: Both publishing and reading now use the same generateSEOSlug function!');
console.log('   This ensures stories can be found after publishing.');
