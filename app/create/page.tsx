'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PublishStoryDialog from '@/components/PublishStoryDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Plus, ChevronLeft, ChevronRight, Loader2, Wand2, Edit, RefreshCcw, Send, Sparkles, X, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStory, setGeneratedStory] = useState('');
  const [showStory, setShowStory] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [isEditMode, setIsEditMode] = useState(true); // Story starts in edit mode
  const [editedStory, setEditedStory] = useState('');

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


  const handleGenerateStory = async () => {
    if (!areAllTabsCompleted()) return;
    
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
        throw new Error(errorData.error || 'Failed to generate story');
      }
      
      const data = await response.json();
      setGeneratedStory(data.story);
      setEditedStory(data.story); // Set edited story for edit mode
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
      // Get existing published stories from localStorage
      const existingStories = JSON.parse(localStorage.getItem('publishedStories') || '[]');
      
      // Create new story object
      const newStory = {
        id: Date.now().toString(),
        title: data.title,
        content: editedStory || generatedStory,
        coverImage: data.coverImage ? data.coverImage.name : null,
        publishedAt: new Date().toISOString(),
        author: 'Anonymous', // Could be enhanced with user auth later
        tags: ['romance', 'erotica'] // Could be enhanced with selected options
      };
      
      // Get existing titles for slug uniqueness
      const existingTitles = existingStories.map((s: any) => s.title);
      
      // Create SEO-friendly URL
      const { createStoryUrl } = await import('../../lib/slug-utils');
      const storyUrl = createStoryUrl(newStory.title, existingTitles);
      
      // Add to existing stories
      const updatedStories = [newStory, ...existingStories];
      
      // Save to localStorage
      localStorage.setItem('publishedStories', JSON.stringify(updatedStories));
      
      console.log('Story published successfully:', newStory);
      
      alert(`Story "${data.title}" published successfully! 🎉\n\nYour story is now available in the Library.`);
      
      // Close dialog
      setShowPublishDialog(false);
      
      // Redirect to the published story
      router.push(storyUrl);
      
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

  const renderOptionGrid = (options: string[], selectedOptions: string[], setSelectedOptions: (options: string[]) => void, title: string, customPlaceholder?: string) => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">{title}</h3>
        {customPlaceholder && (
          <div className="mb-4">
            <input
              type="text"
              placeholder={customPlaceholder}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg"
            />
          </div>
        )}
        <div className="grid grid-cols-3 gap-3">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => handleOptionToggle(option, selectedOptions, setSelectedOptions)}
              className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                selectedOptions.includes(option)
                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700'
                  : 'border-gray-200 hover:border-purple-300 hover:bg-purple-25'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        {selectedOptions.length === 0 && (
          <p className="text-red-500 text-sm mt-2">Please select at least one option</p>
        )}
      </div>
    </div>
  );

  if (showStory) {
    return (
      <React.Fragment>
        <div className="min-h-screen bg-background gradient-to-br from-purple-50 via-pink-50 to-orange-50">
          <Header />
          
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-600 bg-clip-text text-transparent">
                  {isEditMode ? 'Edit Your Story' : 'Your Generated Story'}
                </h1>
                <p className="text-muted-foreground text-lg">
                  {isEditMode 
                    ? '✏️ Make your story perfect - edit, refine, and customize to your liking'
                    : '✨ Crafted with premium AI technology for an exceptional reading experience'
                  }
                </p>
              </div>

              <Card className="bg-white/80 backdrop-blur-sm shadow-2xl border-0 mb-8">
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
                      <p className="text-gray-600 text-center max-w-md leading-relaxed">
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
                          className="w-full h-96 p-6 border border-gray-300 rounded-xl font-serif text-lg leading-relaxed resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          placeholder="Your story will appear here..."
                        />
                      ) : (
                        <div className="prose prose-lg max-w-none">
                          <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50 rounded-2xl p-8 border-2 border-gradient-to-r from-pink-200 to-purple-200 shadow-inner">
                            <div className="whitespace-pre-wrap text-gray-800 leading-relaxed font-serif text-lg">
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
                <Card className="bg-gradient-to-r from-pink-50 via-purple-50 to-orange-50 border-2 border-gradient-to-r from-pink-200 to-orange-200 shadow-xl">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        ✨ Story Actions
                      </h3>
                      <p className="text-gray-600">
                        Edit, regenerate, publish, or create another story
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 justify-center">
                      <Button
                        onClick={handleRegenerate}
                        disabled={isGenerating}
                        className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                            Regenerating...
                          </>
                        ) : (
                          <>
                            <RefreshCcw className="mr-3 h-5 w-5" />
                            Regenerate
                          </>
                        )}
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
                        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      >
                        <Wand2 className="mr-3 h-5 w-5" />
                        Create Again
                      </Button>
                      
                      <Button
                        onClick={handlePublish}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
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
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                Create Your Story
              </h1>
              <p className="text-muted-foreground text-lg">
                Tell our AI what kind of story you want, and we'll create it for you
              </p>
            </div>

            <Card className="bg-white shadow-lg">
              <CardContent className="p-6">
                <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-7 mb-6">
                    <TabsTrigger 
                      value="romance" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!canNavigateToTab('romance')}
                      onClick={() => canNavigateToTab('romance') && setCurrentTab('romance')}
                    >
                      Romance/Trope
                    </TabsTrigger>
                    <TabsTrigger 
                      value="tone" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!canNavigateToTab('tone')}
                      onClick={() => canNavigateToTab('tone') && setCurrentTab('tone')}
                    >
                      Tone
                    </TabsTrigger>
                    <TabsTrigger 
                      value="characters" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!canNavigateToTab('characters')}
                      onClick={() => canNavigateToTab('characters') && setCurrentTab('characters')}
                    >
                      Characters
                    </TabsTrigger>
                    <TabsTrigger 
                      value="setting" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!canNavigateToTab('setting')}
                      onClick={() => canNavigateToTab('setting') && setCurrentTab('setting')}
                    >
                      Setting
                    </TabsTrigger>
                    <TabsTrigger 
                      value="orientation" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!canNavigateToTab('orientation')}
                      onClick={() => canNavigateToTab('orientation') && setCurrentTab('orientation')}
                    >
                      Orientation
                    </TabsTrigger>
                    <TabsTrigger 
                      value="pace" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!canNavigateToTab('pace')}
                      onClick={() => canNavigateToTab('pace') && setCurrentTab('pace')}
                    >
                      Pace
                    </TabsTrigger>
                    <TabsTrigger 
                      value="spiciness" 
                      className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-purple-500 data-[state=active]:text-white disabled:opacity-50 disabled:cursor-not-allowed"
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
                      <h3 className="text-xl font-semibold mb-4">Add your characters</h3>
                      
                      {!isCreatingCharacter ? (
                        <div className="space-y-4">
                          <Button
                            onClick={() => setIsCreatingCharacter(true)}
                            className="w-full p-4 border-2 border-dashed border-pink-300 text-pink-600 hover:border-pink-400 hover:bg-pink-50 transition-all"
                            variant="outline"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Create New Character
                          </Button>
                          
                          <div>
                            <h4 className="font-medium mb-3">Your Saved Characters</h4>
                            {characters.length === 0 ? (
                              <p className="text-muted-foreground text-center py-8">No saved characters</p>
                            ) : (
                              <div className="grid gap-3">
                                {characters.map((character) => (
                                  <div key={character.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h5 className="font-medium">{character.name}</h5>
                                        <p className="text-sm text-muted-foreground">{character.gender} • {character.role || 'No role'}</p>
                                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{character.description}</p>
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
                        <Card className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-lg font-medium">Create New Character</h4>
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
                              <label className="block text-sm font-medium mb-2">Name *</label>
                              <input
                                type="text"
                                placeholder="Character name..."
                                value={newCharacter.name}
                                onChange={(e) => setNewCharacter({...newCharacter, name: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2">Gender *</label>
                              <div className="grid grid-cols-3 gap-3">
                                {genderOptions.map((gender) => (
                                  <button
                                    key={gender}
                                    onClick={() => setNewCharacter({...newCharacter, gender})}
                                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                                      newCharacter.gender === gender
                                        ? 'border-pink-500 bg-pink-50 text-pink-700'
                                        : 'border-gray-200 hover:border-pink-300 hover:bg-pink-25'
                                    }`}
                                  >
                                    {gender}
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2">Role (Optional)</label>
                              <input
                                type="text"
                                placeholder="Enter custom role..."
                                value={newCharacter.role}
                                onChange={(e) => setNewCharacter({...newCharacter, role: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent mb-2"
                              />
                              <p className="text-sm text-muted-foreground mb-2">or choose from presets</p>
                              <div className="grid grid-cols-2 gap-2">
                                {rolePresets.map((role) => (
                                  <button
                                    key={role}
                                    onClick={() => setNewCharacter({...newCharacter, role})}
                                    className="p-2 text-sm border border-gray-200 rounded hover:border-pink-300 hover:bg-pink-25 transition-all text-left"
                                  >
                                    {role}
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2">Personality (Optional)</label>
                              <input
                                type="text"
                                placeholder="Enter custom personality..."
                                value={newCharacter.personality}
                                onChange={(e) => setNewCharacter({...newCharacter, personality: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent mb-2"
                              />
                              <p className="text-sm text-muted-foreground mb-2">or choose from presets</p>
                              <div className="grid grid-cols-2 gap-2">
                                {personalityPresets.map((personality) => (
                                  <button
                                    key={personality}
                                    onClick={() => setNewCharacter({...newCharacter, personality})}
                                    className="p-2 text-sm border border-gray-200 rounded hover:border-pink-300 hover:bg-pink-25 transition-all text-left"
                                  >
                                    {personality}
                                  </button>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium mb-2">Description *</label>
                              <textarea
                                placeholder="Describe your character..."
                                value={newCharacter.description}
                                onChange={(e) => setNewCharacter({...newCharacter, description: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent h-24 resize-none"
                              />
                            </div>
                            
                            <div className="flex gap-3">
                              <Button
                                onClick={handleSaveCharacter}
                                disabled={!newCharacter.name || !newCharacter.gender || !newCharacter.description}
                                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                              >
                                Save Character
                              </Button>
                              <Button
                                onClick={handleCancelCharacter}
                                variant="outline"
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
                        <h3 className="text-xl font-semibold mb-4">How long should your story be?</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {paceOptions.map((pace) => (
                            <button
                              key={pace}
                              onClick={() => setSelectedPace(pace)}
                              className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                                selectedPace === pace
                                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700'
                                  : 'border-gray-200 hover:border-purple-300 hover:bg-purple-25'
                              }`}
                            >
                              {pace}
                            </button>
                          ))}
                        </div>
                        {!selectedPace && (
                          <p className="text-red-500 text-sm mt-2">Please select a pace option</p>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="spiciness">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">How spicy should your story be?</h3>
                        <div className="grid grid-cols-3 gap-3">
                          {spicinessOptions.map((level) => (
                            <button
                              key={level}
                              onClick={() => setSelectedSpiciness(level)}
                              className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                                selectedSpiciness === level
                                  ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700'
                                  : 'border-gray-200 hover:border-purple-300 hover:bg-purple-25'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                        {!selectedSpiciness && (
                          <p className="text-red-500 text-sm mt-2">Please select a spiciness level</p>
                        )}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="flex justify-between mt-8">
                  <Button
                    onClick={handlePrevious}
                    disabled={currentTab === 'romance'}
                    variant="outline"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  
                  {areAllTabsCompleted() ? (
                    <Button
                      onClick={handleGenerateStory}
                      disabled={isGenerating}
                      className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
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
                      className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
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
    </>
  );
};

export default Create;
