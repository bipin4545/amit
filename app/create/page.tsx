'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PublishStoryDialog from '@/components/PublishStoryDialog';
import UpgradeModal from '@/components/UpgradeModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, ChevronLeft, ChevronRight, Loader2, Wand2, Edit, RefreshCcw, Send, Sparkles, X, User, Download, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { generateSEOSlug } from '../../lib/slug-utils';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/lib/database.types';
import { extractTitle } from '@/lib/story-formatter';

const romanceTropeOptions = [
  'Forbidden Love', 'Age Gap', 'Power Imbalance',
  'Taboo & Risqué', 'Friends to Lovers', 'Enemies to Lovers',
  'Slow Burn', 'Instant Attraction', 'Unrequited Love',
  'Second Chance', 'Love Triangle', 'Possessive/Jealous Lover',
  'Opposites Attract', 'Dark Romance', 'Arranged Love',
  'Fake Relationship', 'Casual to Serious', 'Secret Relationship'
];

const toneOptions = [
  'Romantic', 'Passionate', 'Sweet', 'Dark', 'Playful', 'Emotional',
  'Mysterious', 'Intense', 'Light-hearted', 'Dramatic'
];

const characterOptions = [
  'Alpha Male', 'Strong Female Lead', 'Shy Hero', 'Confident Heroine',
  'Bad Boy', 'Good Girl', 'Older Man', 'Younger Woman',
  'CEO/Boss', 'Employee', 'Single Parent', 'Best Friend'
];

const settingOptions = [
  'Modern City', 'Small Town', 'College Campus', 'Workplace',
  'Vacation Resort', 'Hometown Return', 'Foreign Country', 'Rich Neighborhood'
];

const orientationOptions = [
  'Heterosexual (M/F)', 'Gay (M/M)', 'Lesbian (F/F)', 'Bisexual',
  'Polyamorous', 'Transgender', 'Non-binary', 'Queer'
];

const paceOptions = [
  'Quick Read (500-1000 words)', 'Medium Story (1000-2000 words)', 
  'Long Story (2000-3000 words)', 'Epic Tale (3000+ words)'
];

const spicinessOptions = [
  'Sweet & Clean',
  'Mild Heat',
  'Medium Heat',
  'High Heat',
  'Scorching'
];

interface Character {
  id: string;
  name: string;
  gender: string;
  role: string;
  personality: string;
  description: string;
}

const Create = () => {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState('romance');
  const [selectedTropes, setSelectedTropes] = useState<string[]>([]);
  const [selectedTone, setSelectedTone] = useState<string[]>([]);
  const [selectedCharacters, setSelectedCharacters] = useState<string[]>([]);
  const [selectedSetting, setSelectedSetting] = useState<string[]>([]);
  const [selectedOrientation, setSelectedOrientation] = useState<string[]>([]);
  const [selectedPace, setSelectedPace] = useState<string | null>(null);
  const [selectedSpiciness, setSelectedSpiciness] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState('');
  const [customTropeInput, setCustomTropeInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStory, setGeneratedStory] = useState('');
  const [currentStoryId, setCurrentStoryId] = useState<string | null>(null); // Store story ID from database
  const [showStory, setShowStory] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(true); // Story starts in edit mode
  const [editedStory, setEditedStory] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeModalData, setUpgradeModalData] = useState<{
    limitType?: 'daily' | 'monthly';
    currentCount?: number;
    limit?: number;
  }>({});
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = checking, true = authenticated, false = not authenticated
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Character creation state
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isCreatingCharacter, setIsCreatingCharacter] = useState(false);
  const [newCharacter, setNewCharacter] = useState({
    name: '',
    gender: '',
    role: '',
    personality: '',
    description: ''
  });

  const genderOptions = ['Male', 'Female', 'Other'];
  const rolePresets = [
    'Main Character (Protagonist)',
    'Love Interest', 
    'Side Character',
    'Rival/Enemy',
    'Mentor/Guide',
    'Best Friend/Confidant'
  ];
  const personalityPresets = [
    'Pure/Good-Hearted',
    'Heroic but Flawed',
    'Chaotic Wildcard',
    'Self-Serving Antihero',
    'Dark & Mysterious'
  ];

  const handleOptionToggle = (option: string, selectedOptions: string[], setSelectedOptions: (options: string[]) => void) => {
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter(item => item !== option));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  const isTabCompleted = (tab: string) => {
    switch (tab) {
      case 'romance':
        return selectedTropes.length > 0;
      case 'tone':
        return selectedTone.length > 0;
      case 'characters':
        return true; // Character tab is now optional - users can proceed without creating characters
      case 'setting':
        return selectedSetting.length > 0;
      case 'orientation':
        return selectedOrientation.length > 0;
      case 'pace':
        return selectedPace !== null;
      case 'spiciness':
        return selectedSpiciness !== null;
      default:
        return false;
    }
  };

  const canNavigateToTab = (tab: string) => {
    if (tab === 'characters') return true; // Character tab is always accessible
    
    const tabs = ['romance', 'tone', 'characters', 'setting', 'orientation', 'pace', 'spiciness'];
    const targetIndex = tabs.indexOf(tab);
    
    // Check if all previous tabs are completed
    for (let i = 0; i < targetIndex; i++) {
      if (!isTabCompleted(tabs[i])) {
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    const tabs = ['romance', 'tone', 'characters', 'setting', 'orientation', 'pace', 'spiciness'];
    const currentIndex = tabs.indexOf(currentTab);
    
    // Check if current tab is completed before allowing next
    if (!isTabCompleted(currentTab)) {
      return; // Don't navigate if current tab isn't completed
    }
    
    if (currentIndex < tabs.length - 1) {
      setCurrentTab(tabs[currentIndex + 1]);
    }
  };

  const handlePrevious = () => {
    const tabs = ['romance', 'tone', 'characters', 'setting', 'orientation', 'pace', 'spiciness'];
    const currentIndex = tabs.indexOf(currentTab);
    if (currentIndex > 0) {
      setCurrentTab(tabs[currentIndex - 1]);
    }
  };

  const areAllTabsCompleted = () => {
    const requiredTabs = ['romance', 'tone', 'setting', 'orientation', 'pace', 'spiciness'];
    return requiredTabs.every(tab => isTabCompleted(tab));
  };

  // Check authentication on component mount and when auth state changes
  useEffect(() => {
    const checkAuth = async () => {
      setIsCheckingAuth(true);
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('Auth check error:', error);
          setIsAuthenticated(false);
        } else {
          setIsAuthenticated(!!session);
          if (!session) {
            console.log('User not authenticated');
          }
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        setIsAuthenticated(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();

    // Listen for auth state changes
    let subscription: { unsubscribe: () => void } | null = null;
    
    try {
      const authStateChange = supabase.auth.onAuthStateChange((event, session) => {
        setIsAuthenticated(!!session);
        if (!session && event === 'SIGNED_OUT') {
          console.log('User signed out');
        }
      });
      
      subscription = authStateChange.data.subscription;
    } catch (error) {
      console.error('Error setting up auth state listener:', error);
    }

    return () => {
      // Safely unsubscribe if subscription exists
      try {
        if (subscription && typeof subscription.unsubscribe === 'function') {
          subscription.unsubscribe();
        }
      } catch (error) {
        console.error('Error unsubscribing from auth state:', error);
      }
    };
  }, []);

  const handleGenerateStory = async () => {
    // First check if all tabs are completed
    if (!areAllTabsCompleted()) {
      alert('Please complete all required fields before generating a story.');
      return;
    }
    
    // Check authentication before proceeding
    if (!isAuthenticated) {
      alert('Please login to generate stories. You will be redirected to the login page.');
      router.push('/auth/login?redirectTo=/create');
      return;
    }
    
    setIsGenerating(true);
    setGeneratedStory('');
    
    try {
      // Get session token (double check)
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        alert('Session expired. Please login again.');
        router.push('/auth/login?redirectTo=/create');
        return;
      }

      const requestData = {
        tropes: selectedTropes,
        tone: selectedTone,
        characters: selectedCharacters,
        setting: selectedSetting,
        orientation: selectedOrientation,
        pace: selectedPace,
        spiciness: selectedSpiciness,
        customInput: customInput.trim()
      };
      
      const response = await fetch('/api/stories/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(requestData),
      });
      
      if (!response.ok) {
        let errorData: any = {};
        let responseText = '';
        
        try {
          responseText = await response.text();
          console.log('=== ERROR RESPONSE DEBUG ===');
          console.log('Response status:', response.status);
          console.log('Response statusText:', response.statusText);
          console.log('Response text length:', responseText.length);
          console.log('Response text (first 1000 chars):', responseText.substring(0, 1000));
          console.log('Response headers:', Object.fromEntries(response.headers.entries()));
          
          if (responseText && responseText.trim()) {
            try {
              errorData = JSON.parse(responseText);
            } catch (parseError) {
              console.error('Failed to parse JSON:', parseError, 'Response text:', responseText);
              errorData = {
                error: 'Invalid response format',
                message: responseText.substring(0, 200) || 'Unknown error',
                rawResponse: responseText
              };
            }
          } else {
            errorData = {
              error: `HTTP ${response.status}: ${response.statusText}`,
              message: 'Empty response from server'
            };
          }
        } catch (textError) {
          console.error('Failed to read response text:', textError);
          errorData = {
            error: `HTTP ${response.status}: ${response.statusText}`,
            message: 'Failed to read error response'
          };
        }
        
        // Check if it's a limit reached error
        if (errorData.limitReached) {
          setUpgradeModalData({
            limitType: errorData.limitType,
            currentCount: errorData.currentCount,
            limit: errorData.limit
          });
          setShowUpgradeModal(true);
          return;
        }
        
        // Log detailed error for debugging (using console.log to avoid supabase filter)
        const errorDetails = {
          status: response.status,
          statusText: response.statusText,
          error: errorData.error,
          message: errorData.message,
          details: errorData.details,
          code: errorData.code,
          fullError: errorData,
          responseText: responseText.substring(0, 500)
        };
        
        // Use console.log instead of console.error to avoid supabase filter
        console.log('Story generation API error details:', errorDetails);
        
        // Also log individual properties
        if (errorData.error) console.log('Error:', errorData.error);
        if (errorData.message) console.log('Message:', errorData.message);
        if (errorData.details) console.log('Details:', errorData.details);
        if (responseText) console.log('Response text:', responseText.substring(0, 500));
        
        const errorMessage = errorData.details 
          ? `${errorData.error || 'Failed to generate story'}: ${errorData.details}`
          : errorData.error || errorData.message || `Failed to generate story (Status: ${response.status})`;
        
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      setGeneratedStory(data.story?.content || data.story || '');
      setEditedStory(data.story?.content || data.story || ''); // Set edited story for edit mode
      setCurrentStoryId(data.story?.id || null); // Store story ID from database
      setShowStory(true);
      
    } catch (error) {
      console.error('Story generation error:', error);
      alert(`Sorry, there was an error generating your story: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveStory = () => {
    setGeneratedStory(editedStory);
    alert('Story saved successfully! 🎉');
  };

  const handleDownload = () => {
    const storyContent = editedStory || generatedStory;

    // Extract title from story content
    const storyTitle = extractTitle(storyContent) || 'My Romance Story';

    // Prepare story content (remove title if it's already extracted)
    let contentToFormat = storyContent;
    if (storyTitle && contentToFormat.startsWith(storyTitle)) {
      contentToFormat = contentToFormat.substring(storyTitle.length).trim();
      if (contentToFormat.startsWith('\n')) {
        contentToFormat = contentToFormat.substring(1);
      }
    }

    // Clean up content for display
    contentToFormat = contentToFormat
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Convert **bold** to HTML bold
      .replace(/\n\n+/g, '</p><p>') // Convert double line breaks to paragraph breaks
      .trim();

    // Create HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${storyTitle}</title>
          <style>
            body {
              font-family: 'Times New Roman', serif;
              font-size: 12pt;
              line-height: 1.6;
              margin: 1in;
              max-width: 6.5in;
            }
            h1 {
              font-size: 24pt;
              font-weight: bold;
              text-align: center;
              margin-bottom: 0.5in;
              color: #333;
            }
            .metadata {
              font-size: 10pt;
              color: #666;
              text-align: center;
              margin-bottom: 0.3in;
              border-bottom: 1px solid #ccc;
              padding-bottom: 0.2in;
            }
            p {
              margin-bottom: 0.25in;
              text-align: justify;
              text-justify: inter-word;
            }
            .footer {
              position: fixed;
              bottom: 0.5in;
              left: 1in;
              right: 1in;
              font-size: 8pt;
              color: #999;
              text-align: center;
              border-top: 1px solid #eee;
              padding-top: 0.1in;
            }
            @media print {
              body { margin: 0.5in; }
              .footer { position: fixed; bottom: 0.5in; }
            }
          </style>
        </head>
        <body>
          <h1>${storyTitle}</h1>
          <div class="metadata">
            Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}<br>
            Created with SmutStoryFinder.ai
          </div>
          <p>${contentToFormat}</p>
          <div class="footer">
            Generated by SmutStoryFinder.ai - Professional AI Romance Stories
          </div>
        </body>
      </html>
    `;

    // Create a blob with the HTML content
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    // Open in new window for printing/saving as PDF
    const printWindow = window.open(url, '_blank');

    if (printWindow) {
      // Wait for the content to load, then trigger print dialog
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();

        // Close the window after a delay (user can cancel print if needed)
        setTimeout(() => {
          printWindow.close();
          URL.revokeObjectURL(url);
        }, 1000);
      };
    } else {
      // Fallback: Download as HTML file if popup is blocked
      const link = document.createElement('a');
      link.href = url;
      link.download = `${storyTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      alert('PDF download initiated. Use your browser\'s print function (Ctrl+P / Cmd+P) and select "Save as PDF" to save as PDF.');
    }
  };

  const handleRegenerate = async () => {
    setIsGenerating(true);
    setGeneratedStory('');
    
    try {
      const requestData = {
        tropes: selectedTropes,
        tone: selectedTone,
        characters: selectedCharacters,
        setting: selectedSetting,
        orientation: selectedOrientation,
        pace: selectedPace,
        spiciness: selectedSpiciness,
        customInput: customInput.trim()
      };
      
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to regenerate story');
      }
      
      const data = await response.json();
      setGeneratedStory(data.story);
      setIsGenerating(false);
    } catch (error) {
      console.error('Story regeneration error:', error);
      alert(`Sorry, there was an error regenerating your story: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setIsGenerating(false);
    }
  };

  const handlePublish = () => {
    setShowPublishDialog(true);
  };

  const handlePublishStory = async (data: { title: string; coverImage?: File }) => {
    try {
      // Explicitly type the data parameter
      const publishData = data as { title: string; coverImage?: File };
      
      // Get session token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('Please log in to publish your story.');
        router.push('/auth/login?redirectTo=/create');
        return;
      }

      // Check if we have a story ID (from generation)
      if (!currentStoryId) {
        alert('No story found. Please generate a story first.');
        return;
      }

      let coverImageUrl: string | null = null;

      // Upload cover image if provided
      if (publishData.coverImage) {
        try {
          console.log('📸 Starting cover image upload...');
          const formData = new FormData();
          formData.append('file', publishData.coverImage);

          const uploadResponse = await fetch('/api/stories/upload-image', {
            method: 'POST',
            body: formData
          });

          if (uploadResponse.ok) {
            const uploadData = await uploadResponse.json();
            coverImageUrl = uploadData.url;
            console.log('✅ Cover image uploaded successfully:', coverImageUrl);
          } else {
            const errorData = await uploadResponse.json();
            console.error('❌ Image upload failed:', errorData);
            alert(`Failed to upload cover image: ${errorData.error || 'Unknown error'}. Story will be published without cover image.`);
          }
        } catch (uploadError) {
          console.error('❌ Image upload error:', uploadError);
          alert('Failed to upload cover image. Story will be published without cover image.');
        }
      } else {
        console.log('ℹ️ No cover image provided');
      }

      // Generate slug from title using SEO-friendly function
      const slug = generateSEOSlug(publishData.title);

      // Update story in database
      console.log('💾 Updating story in database...');
      console.log('📝 Story ID:', currentStoryId);
      console.log('🖼️ Cover image URL to save:', coverImageUrl);

      const updateData = {
        title: publishData.title,
        content: editedStory || generatedStory,
        cover_image: coverImageUrl,
        status: 'published',
        is_public: true,
        published_at: new Date().toISOString(),
        slug: slug,
        excerpt: (editedStory || generatedStory).substring(0, 200) + '...'
      };

      const { data: updatedStory, error: updateError } = await ((supabase
        .from('stories') as any)
        .update(updateData)
        .eq('id', currentStoryId)
        .select() as any);

      if (updateError || !updatedStory) {
        console.error('❌ Failed to publish story:', updateError);
        console.error('❌ Update error details:', JSON.stringify(updateError, null, 2));
        alert('Failed to publish story. Please try again.');
        return;
      }

      console.log('✅ Story published successfully!');
      console.log('📊 Updated story data:', updatedStory);
      console.log('🖼️ Saved cover_image:', (updatedStory as any)?.[0]?.cover_image);
      console.log('📝 Story status check:', {
        is_public: (updatedStory as any)?.[0]?.is_public,
        status: (updatedStory as any)?.[0]?.status,
        published_at: (updatedStory as any)?.[0]?.published_at
      });

      alert(`Story "${publishData.title}" published successfully! 🎉\n\nYour story is now available in the Library and Explore page.`);

      // Close dialog
      setShowPublishDialog(false);

      // Redirect to the published story
      if ((updatedStory as any)?.[0]?.slug) {
        router.push(`/story/${(updatedStory as any)?.[0].slug}`);
      } else {
        router.push(`/story/${(updatedStory as any)?.[0]?.id}`);
      }
      
    } catch (error) {
      console.error('Error publishing story:', error);
      alert('Sorry, there was an error publishing your story. Please try again.');
    }
  };

  const handleSaveCharacter = () => {
    if (newCharacter.name && newCharacter.gender && newCharacter.description) {
      const character: Character = {
        id: Date.now().toString(),
        ...newCharacter
      };
      setCharacters([...characters, character]);
      setNewCharacter({
        name: '',
        gender: '',
        role: '',
        personality: '',
        description: ''
      });
      setIsCreatingCharacter(false);
    }
  };

  const handleCancelCharacter = () => {
    setNewCharacter({
      name: '',
      gender: '',
      role: '',
      personality: '',
      description: ''
    });
    setIsCreatingCharacter(false);
  };

  const handleAddCustomTrope = (selectedOptions: string[], setSelectedOptions: (options: string[]) => void, options: string[]) => {
    const trimmedInput = customTropeInput.trim();
    if (trimmedInput && !selectedOptions.includes(trimmedInput) && !options.includes(trimmedInput)) {
      setSelectedOptions([...selectedOptions, trimmedInput]);
      setCustomTropeInput('');
    }
  };

  const handleCustomTropeKeyPress = (e: React.KeyboardEvent<HTMLInputElement>, selectedOptions: string[], setSelectedOptions: (options: string[]) => void, options: string[]) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomTrope(selectedOptions, setSelectedOptions, options);
    }
  };

  const renderOptionGrid = (options: string[], selectedOptions: string[], setSelectedOptions: (options: string[]) => void, title: string, customPlaceholder?: string) => {

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-4 dark:text-gray-100">{title}</h3>
          {customPlaceholder && (
            <div className="mb-4">
              <input
                type="text"
                placeholder={customPlaceholder}
                value={customTropeInput}
                onChange={(e) => setCustomTropeInput(e.target.value)}
                onKeyPress={(e) => handleCustomTropeKeyPress(e, selectedOptions, setSelectedOptions, options)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              {customTropeInput.trim() && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Press Enter to add "{customTropeInput.trim()}"
                </p>
              )}
            </div>
          )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => handleOptionToggle(option, selectedOptions, setSelectedOptions)}
              className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                selectedOptions.includes(option)
                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300'
                  : 'border-gray-200 dark:border-gray-600 hover:border-purple-300 hover:bg-purple-25 dark:hover:bg-gray-700 dark:text-gray-200'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        {selectedOptions.length === 0 && (
          <p className="text-red-500 dark:text-red-400 text-sm mt-2">Please select at least one option</p>
        )}
      </div>
    </div>
    );
  };

  if (showStory) {
    return (
      <React.Fragment>
        <div className="min-h-screen bg-background gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-200">
          <Header />
          
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-600 bg-clip-text text-transparent">
                  {isEditMode ? 'Edit Your Story' : 'Your Generated Story'}
                </h1>
                <p className="text-muted-foreground dark:text-gray-300 text-lg">
                  {isEditMode 
                    ? '✏️ Make your story perfect - edit, refine, and customize to your liking'
                    : '✨ Crafted with premium AI technology for an exceptional reading experience'
                  }
                </p>
              </div>

              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-2xl border-0 dark:border dark:border-gray-700 mb-8">
                <CardContent className="p-8">
                  {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-20">
                      <div className="relative">
                        <Loader2 className="h-16 w-16 animate-spin text-gradient-to-r from-pink-500 to-purple-500" />
                        <Sparkles className="h-8 w-8 text-orange-400 absolute -top-2 -right-2 animate-pulse" />
                      </div>
                      <h3 className="text-2xl font-bold mt-6 mb-2 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        ✨ Crafting Your Masterpiece
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 text-center max-w-md leading-relaxed">
                        Our premium AI is weaving together your preferences to create a personalized, engaging story that captures your imagination...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                          Edit Your Story
                        </h3>
                        <div className="flex gap-2">
                          {isEditMode && (
                            <Button
                              onClick={handleSaveStory}
                              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 text-sm font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                            >
                              💾 Save
                            </Button>
                          )}
                          <Button
                            onClick={() => setIsEditMode(!isEditMode)}
                            variant="outline"
                            size="sm"
                            className="border-purple-300 text-purple-700 hover:bg-purple-50"
                          >
                            {isEditMode ? '👁️ Preview' : '✏️ Edit'}
                          </Button>
                        </div>
                      </div>
                      
                      {isEditMode ? (
                        <textarea
                          value={editedStory}
                          onChange={(e) => setEditedStory(e.target.value)}
                          className="w-full h-96 p-6 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-xl font-serif text-lg leading-relaxed resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          placeholder="Your story will appear here..."
                        />
                      ) : (
                        <div className="prose prose-lg max-w-none">
                          <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50 dark:from-gray-700 dark:via-gray-700 dark:to-gray-700 rounded-2xl p-8 border-2 border-gradient-to-r from-pink-200 to-purple-200 dark:border-gray-600 shadow-inner">
                            <div className="whitespace-pre-wrap text-gray-800 dark:text-gray-100 leading-relaxed font-serif text-lg">
                              {editedStory}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {!isGenerating && generatedStory && (
                <Card className="bg-gradient-to-r from-pink-50 via-purple-50 to-orange-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 border-2 border-gradient-to-r from-pink-200 to-orange-200 dark:border-gray-700 shadow-xl">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        ✨ Story Actions
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300">
                        Edit, regenerate, publish, or create another story
                      </p>
                    </div>
                    
                    <div className="flex flex-col gap-3">
                      <Button
                        onClick={handleDownload}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
                      >
                        <Download className="mr-3 h-5 w-5" />
                        Print PDF
                      </Button>
                      
                      <Button
                        onClick={() => {
                          setShowStory(false);
                          setGeneratedStory('');
                          setEditedStory('');
                          setIsEditMode(true); // Reset to edit mode
                          setCurrentTab('romance'); // Reset to first tab
                          // Reset URL back to /create
                          window.history.pushState({}, '', '/create');
                        }}
                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
                      >
                        <Wand2 className="mr-3 h-5 w-5" />
                        Create Again
                      </Button>
                      
                      <Button
                        onClick={handlePublish}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
                      >
                        <Send className="mr-3 h-5 w-5" />
                        Publish Story
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          <PublishStoryDialog
            isOpen={showPublishDialog}
            onClose={() => setShowPublishDialog(false)}
            storyTitle="In the pulsating heart of..."
            onPublish={handlePublishStory}
          />
        </div>
      </React.Fragment>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-background dark:bg-gray-900 transition-colors duration-200">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-sm sm:max-w-2xl lg:max-w-4xl xl:max-w-6xl mx-auto">
            <div className="text-center mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Create Your Story
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-muted-foreground dark:text-gray-300 px-2">
                Tell our AI what kind of story you want, and we'll create it for you
              </p>
            </div>

            <Card className="bg-white dark:bg-gray-800 dark:border-gray-700 shadow-lg">
              <CardContent className="p-4 sm:p-6">
                <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
                  <TabsList className="flex w-full overflow-x-auto sm:grid sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 mb-6 h-auto p-1 gap-1 scrollbar-hide">
                    <TabsTrigger
                      value="romance"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[80px] sm:min-w-0"
                      disabled={!canNavigateToTab('romance')}
                      onClick={() => canNavigateToTab('romance') && setCurrentTab('romance')}
                    >
                      Romance
                    </TabsTrigger>
                    <TabsTrigger
                      value="tone"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[60px] sm:min-w-0"
                      disabled={!canNavigateToTab('tone')}
                      onClick={() => canNavigateToTab('tone') && setCurrentTab('tone')}
                    >
                      Tone
                    </TabsTrigger>
                    <TabsTrigger
                      value="characters"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[90px] sm:min-w-0"
                      disabled={!canNavigateToTab('characters')}
                      onClick={() => canNavigateToTab('characters') && setCurrentTab('characters')}
                    >
                      Characters
                    </TabsTrigger>
                    <TabsTrigger
                      value="setting"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[70px] sm:min-w-0"
                      disabled={!canNavigateToTab('setting')}
                      onClick={() => canNavigateToTab('setting') && setCurrentTab('setting')}
                    >
                      Setting
                    </TabsTrigger>
                    <TabsTrigger
                      value="orientation"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[100px] sm:min-w-0"
                      disabled={!canNavigateToTab('orientation')}
                      onClick={() => canNavigateToTab('orientation') && setCurrentTab('orientation')}
                    >
                      Orientation
                    </TabsTrigger>
                    <TabsTrigger
                      value="pace"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[50px] sm:min-w-0"
                      disabled={!canNavigateToTab('pace')}
                      onClick={() => canNavigateToTab('pace') && setCurrentTab('pace')}
                    >
                      Pace
                    </TabsTrigger>
                    <TabsTrigger
                      value="spiciness"
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm px-3 sm:px-4 py-3 flex-shrink-0 min-w-[85px] sm:min-w-0"
                      disabled={!canNavigateToTab('spiciness')}
                      onClick={() => canNavigateToTab('spiciness') && setCurrentTab('spiciness')}
                    >
                      Spiciness
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="romance">
                    {renderOptionGrid(romanceTropeOptions, selectedTropes, setSelectedTropes, "What kind of Romance/Trope do you like?", "Type your custom romance trope and press Enter to add")}
                  </TabsContent>

                  <TabsContent value="tone">
                    {renderOptionGrid(toneOptions, selectedTone, setSelectedTone, "What tone would you like for your story?")}
                  </TabsContent>

                  <TabsContent value="characters" className="space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-4 dark:text-gray-100">Add your characters</h3>
                      
                      {!isCreatingCharacter ? (
                        <div className="space-y-4">
                          <Button
                            onClick={() => setIsCreatingCharacter(true)}
                            className="w-full p-4 border-2 border-dashed border-pink-300 dark:border-pink-600 text-pink-600 dark:text-pink-400 hover:border-pink-400 hover:bg-pink-50 dark:hover:bg-pink-900/20 transition-all"
                            variant="outline"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Create New Character
                          </Button>
                          
                          <div>
                            <h4 className="font-medium mb-3 dark:text-gray-200">Your Saved Characters</h4>
                            {characters.length === 0 ? (
                              <p className="text-muted-foreground dark:text-gray-400 text-center py-8">No saved characters</p>
                            ) : (
                              <div className="grid gap-3">
                                {characters.map((character) => (
                                  <div key={character.id} className="p-4 border dark:border-gray-700 dark:bg-gray-700 rounded-lg hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h5 className="font-medium dark:text-gray-100">{character.name}</h5>
                                        <p className="text-sm text-muted-foreground dark:text-gray-400">{character.gender} • {character.role || 'No role'}</p>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">{character.description}</p>
                                      </div>
                                      <User className="h-8 w-8 text-pink-500" />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <Card className="p-4 sm:p-6 dark:bg-gray-700 dark:border-gray-600">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-lg font-medium dark:text-gray-100">Create New Character</h4>
                            <Button 
                              onClick={handleCancelCharacter}
                              variant="ghost" 
                              size="sm"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium mb-2 dark:text-gray-200">Name *</label>
                              <input
                                type="text"
                                placeholder="Character name..."
                                value={newCharacter.name}
                                onChange={(e) => setNewCharacter({...newCharacter, name: e.target.value})}
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-600 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2 dark:text-gray-200">Gender *</label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {genderOptions.map((gender) => (
                                  <button
                                    key={gender}
                                    onClick={() => setNewCharacter({...newCharacter, gender})}
                                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                                      newCharacter.gender === gender
                                        ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300'
                                        : 'border-gray-200 dark:border-gray-600 hover:border-pink-300 hover:bg-pink-25 dark:hover:bg-gray-600 dark:text-gray-200'
                                    }`}
                                  >
                                    {gender}
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2 dark:text-gray-200">Role (Optional)</label>
                              <input
                                type="text"
                                placeholder="Enter custom role..."
                                value={newCharacter.role}
                                onChange={(e) => setNewCharacter({...newCharacter, role: e.target.value})}
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-600 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent mb-2"
                              />
                              <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">or choose from presets</p>
                              <div className="grid grid-cols-2 gap-2">
                                {rolePresets.map((role) => (
                                  <button
                                    key={role}
                                    onClick={() => setNewCharacter({...newCharacter, role})}
                                    className="p-2 text-sm border border-gray-200 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600 rounded hover:border-pink-300 hover:bg-pink-25 transition-all text-left"
                                  >
                                    {role}
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2 dark:text-gray-200">Personality (Optional)</label>
                              <input
                                type="text"
                                placeholder="Enter custom personality..."
                                value={newCharacter.personality}
                                onChange={(e) => setNewCharacter({...newCharacter, personality: e.target.value})}
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-600 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent mb-2"
                              />
                              <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">or choose from presets</p>
                              <div className="grid grid-cols-2 gap-2">
                                {personalityPresets.map((personality) => (
                                  <button
                                    key={personality}
                                    onClick={() => setNewCharacter({...newCharacter, personality})}
                                    className="p-2 text-sm border border-gray-200 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600 rounded hover:border-pink-300 hover:bg-pink-25 transition-all text-left"
                                  >
                                    {personality}
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2 dark:text-gray-200">Description *</label>
                              <textarea
                                placeholder="Describe your character..."
                                value={newCharacter.description}
                                onChange={(e) => setNewCharacter({...newCharacter, description: e.target.value})}
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-600 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent h-24 resize-none"
                              />
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-3">
                              <Button
                                onClick={handleSaveCharacter}
                                disabled={!newCharacter.name || !newCharacter.gender || !newCharacter.description}
                                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white w-full sm:w-auto"
                              >
                                Save Character
                              </Button>
                              <Button
                                onClick={handleCancelCharacter}
                                variant="outline"
                                className="w-full sm:w-auto"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </Card>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="setting">
                    {renderOptionGrid(settingOptions, selectedSetting, setSelectedSetting, "Where would you like your story to take place?")}
                  </TabsContent>

                  <TabsContent value="orientation">
                    {renderOptionGrid(orientationOptions, selectedOrientation, setSelectedOrientation, "What orientation would you like for your characters?")}
                  </TabsContent>

                  <TabsContent value="pace">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4 dark:text-gray-100">How long should your story be?</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {paceOptions.map((pace) => (
                            <button
                              key={pace}
                              onClick={() => setSelectedPace(pace)}
                              className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                                selectedPace === pace
                                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300'
                                  : 'border-gray-200 dark:border-gray-600 hover:border-purple-300 hover:bg-purple-25 dark:hover:bg-gray-700 dark:text-gray-200'
                              }`}
                            >
                              {pace}
                            </button>
                          ))}
                        </div>
                        {!selectedPace && (
                          <p className="text-red-500 dark:text-red-400 text-sm mt-2">Please select a pace option</p>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="spiciness">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4 dark:text-gray-100">How spicy should your story be?</h3>
                        <div className="grid grid-cols-3 gap-3">
                          {spicinessOptions.map((level) => (
                            <button
                              key={level}
                              onClick={() => setSelectedSpiciness(level)}
                              className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                                selectedSpiciness === level
                                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300'
                                  : 'border-gray-200 dark:border-gray-600 hover:border-purple-300 hover:bg-purple-25 dark:hover:bg-gray-700 dark:text-gray-200'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                        {!selectedSpiciness && (
                          <p className="text-red-500 dark:text-red-400 text-sm mt-2">Please select a spiciness level</p>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="flex flex-col sm:flex-row justify-between gap-4 mt-8">
                  <Button
                    onClick={handlePrevious}
                    disabled={currentTab === 'romance'}
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  
                  {areAllTabsCompleted() ? (
                    <Button
                      onClick={handleGenerateStory}
                      disabled={isGenerating || isCheckingAuth || !isAuthenticated}
                      className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                      title={!isAuthenticated ? 'Please login to generate stories' : ''}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                          Generating Story...
                        </>
                      ) : (
                        <>
                          <Wand2 className="mr-3 h-5 w-5" />
                          Generate Story
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNext}
                      className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 w-full sm:w-auto"
                    >
                      Next
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
      
      {/* Upgrade Modal */}
      <UpgradeModal
        open={showUpgradeModal}
        onOpenChange={setShowUpgradeModal}
        currentPlan="free"
        limitType={upgradeModalData.limitType}
        currentCount={upgradeModalData.currentCount}
        limit={upgradeModalData.limit}
      />
    </>
  );
};

export default Create;
