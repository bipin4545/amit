'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import StoryReader from '../page';

const SEOStoryPage = () => {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const slug = params.slug as string;

  useEffect(() => {
    // Load story to check if slug matches
    const checkSlug = async () => {
      try {
        const publishedStories = JSON.parse(localStorage.getItem('publishedStories') || '[]');
        let foundStory = publishedStories.find((s: any) => s.id.toString() === id);

        if (!foundStory) {
          // Check static stories
          const savedStories = [
            {
              id: 1,
              title: "The CEO's Secret Desire",
              author: "Anonymous",
              createdAt: "2024-01-20",
              views: 1245,
              likes: 89,
              coverImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=96&h=192&fit=crop&crop=center",
              preview: "When ambitious marketing director Sarah meets the mysterious new CEO...",
              expanded: false,
              content: "The elevator stopped on the thirty-eighth floor..."
            },
            {
              id: 2,
              title: "Midnight in Paris",
              author: "RomanceWriter",
              createdAt: "2024-01-18",
              views: 892,
              likes: 67,
              coverImage: "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=96&h=192&fit=crop&crop=center",
              preview: "A chance encounter in the City of Love leads to an unforgettable night...",
              expanded: false,
              content: "The streets of Paris glowed under the soft light..."
            },
            {
              id: 3,
              title: "The Forbidden Professor",
              author: "Anonymous",
              createdAt: "2024-01-15",
              views: 2103,
              likes: 156,
              coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=96&h=192&fit=crop&crop=center",
              preview: "Graduate student Emma never expected her thesis advisor to be so...",
              expanded: false,
              content: "Professor James Harrison was everything Emma had heard and more..."
            }
          ];
          foundStory = savedStories.find((s: any) => s.id.toString() === id);
        }

        if (foundStory) {
          // Import slug utility
          const { generateSlug } = await import('../../../../lib/slug-utils');
          const expectedSlug = generateSlug(foundStory.title);

          // If slug doesn't match, redirect to correct URL
          if (slug !== expectedSlug) {
            router.replace(`/story/${id}/${expectedSlug}`);
            return;
          }
        }
      } catch (error) {
        console.error('Error checking slug:', error);
      }
    };

    checkSlug();
  }, [id, slug, router]);

  // Render the story reader component
  return <StoryReader />;
};

export default SEOStoryPage;
