'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, RefreshCcw, Send, Wand2, Loader2, Upload, Sparkles, Crown, Zap } from 'lucide-react';
import { toast } from 'sonner';

// Import credit system
import { CreditManager, SUBSCRIPTION_PLANS, CREDIT_COSTS, type SubscriptionPlan } from '@/lib/credit-system';
import { safeParseJSON, safeGetItem, safeSetItem, safeSetJSON } from '@/lib/utils';

interface FormData {
  romance: string | string[];
  tone: string;
  characters: { name: string }[];
  setting: string;
  orientation: string;
  pace: string;
  spiciness: string;
}

const EditStory = () => {
  const params = useParams();
  const id = params.id;
  const router = useRouter();
  const [story, setStory] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [nextDirection, setNextDirection] = useState('');
  const [formData, setFormData] = useState<FormData>({} as FormData);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [publishData, setPublishData] = useState({
    title: '',
    coverImage: null as File | null,
    generateAICover: false
  });
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [showCreditDialog, setShowCreditDialog] = useState(false);
  const [userCredits, setUserCredits] = useState(50);
  const [userSubscription, setUserSubscription] = useState<SubscriptionPlan>(SUBSCRIPTION_PLANS[0]);
  const [storiesGenerated, setStoriesGenerated] = useState(0); // Track monthly usage
  
  // Edit mode states
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editImage, setEditImage] = useState<string | null>(null);

  const nextDirectionOptions = [
    'Continue the romantic tension',
    'Add more intimate scenes',
    'Introduce conflict or drama',
    'Develop character backstories',
    'Move to a different setting',
    'Add unexpected plot twist'
  ];

  useEffect(() => {
    // Check if we're editing an existing story
    if (id && id !== 'new') {
      try {
        const publishedStories = safeParseJSON<any[]>('publishedStories', []);
        const storyToEdit = publishedStories.find((s: any) => s.id.toString() === id.toString());
        
        if (storyToEdit) {
          setIsEditMode(true);
          setEditTitle(storyToEdit.title || '');
          setEditContent(storyToEdit.content || '');
          setEditImage(storyToEdit.coverImage || null);
        } else {
          // Check saved stories
          const savedStories = [
            // ... existing saved stories data ...
            {
              id: 1,
              title: "The CEO's Secret Desire",
              author: "Anonymous",
              createdAt: "2024-01-20",
              views: 1245,
              likes: 89,
              coverImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=400&fit=crop&crop=center",
              preview: "When ambitious marketing director Sarah meets the mysterious new CEO...",
              expanded: false,
              content: "The elevator stopped on the thirty-eighth floor, and in walked a man who commanded attention without saying a word. Tall, with dark hair that looked like he'd run his fingers through it, and eyes the color of storm clouds, he was undeniably magnetic. His tailored suit fit him perfectly, speaking of power and success.\n\n'Going up?' he asked, his voice a low rumble that sent shivers down Sarah's spine.\n\nShe nodded, suddenly finding it difficult to speak. There was something familiar about him, but she couldn't place where he might have seen him before."
            },
            {
              id: 2,
              title: "Midnight in Paris",
              author: "RomanceWriter",
              createdAt: "2024-01-18",
              views: 892,
              likes: 67,
              coverImage: "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=200&h=400&fit=crop&crop=center",
              preview: "A chance encounter in the City of Love leads to an unforgettable night...",
              expanded: false,
              content: "The streets of Paris glowed under the soft light of vintage street lamps. Emma walked alone, her heels clicking against the cobblestones as she made her way back to her hotel. The wine from dinner had left her feeling bold, adventurous in a way she'd never felt before.\n\nThat's when she saw him – a figure silhouetted against the glow of a café window, sketching the night scene with practiced strokes. Something about the way he moved, the concentration on his face, drew her closer."
            },
            {
              id: 3,
              title: "The Forbidden Professor",
              author: "Anonymous",
              createdAt: "2024-01-15",
              views: 2103,
              likes: 156,
              coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=200&h=400&fit=crop&crop=center",
              preview: "Graduate student Emma never expected her thesis advisor to be so...",
              expanded: false,
              content: "Professor James Harrison was everything Emma had heard and more. Brilliant, demanding, and undeniably attractive in a way that made focusing on her research nearly impossible. The late nights in his office, working on his thesis, had become both a blessing and a curse.\n\n'You're distracted tonight,' he observed, looking up from the papers spread across his desk. His dark eyes met hers, and Emma felt her breath catch."
            }
          ];
          const savedStory = savedStories.find((s: any) => s.id.toString() === id.toString());
          if (savedStory) {
            setIsEditMode(true);
            setEditTitle(savedStory.title || '');
            setEditContent(savedStory.content || '');
            setEditImage(savedStory.coverImage || null);
          }
        }
      } catch (error) {
        console.error('Error loading story for editing:', error);
      }
    }
  }, [id]);

  useEffect(() => {
    // Load user data from CreditManager
    setUserCredits(CreditManager.getCredits());
    setUserSubscription(CreditManager.getSubscription());
    setStoriesGenerated(parseInt(safeGetItem('storiesGenerated', '0')));
  }, []);

  const updateCredits = () => {
    setUserCredits(CreditManager.getCredits());
  };

  const checkStoryLimit = () => {
    // Check credits first
    if (!CreditManager.canUseFeature('storyGeneration')) {
      setShowCreditDialog(true);
      return false;
    }

    // Check subscription limits
    if (userSubscription.limits.storiesPerMonth !== -1 && 
        storiesGenerated >= userSubscription.limits.storiesPerMonth) {
      setShowUpgradeDialog(true);
      return false;
    }

    return true;
  };

  const generateInitialStory = async () => {
    if (!checkStoryLimit()) return;

    // Deduct credits for story generation
    if (!CreditManager.deductCredits(CREDIT_COSTS.storyGeneration)) {
      setShowCreditDialog(true);
      return;
    }

    setIsGenerating(true);
    updateCredits(); // Update UI

    // Track story generation
    const newStoriesGenerated = storiesGenerated + 1;
    setStoriesGenerated(newStoriesGenerated);
    safeSetItem('storiesGenerated', newStoriesGenerated.toString());

    // Simulate API call delay
    setTimeout(() => {
      setStory(`# 📚 Premium Story Preview

**Romance/Trope:** ${Array.isArray(formData.romance) ? formData.romance.join(', ') : formData.romance}
**Tone:** ${formData.tone}
**Characters:** ${formData.characters?.map((c: any) => c.name).join(', ') || 'Custom characters'}
**Setting:** ${formData.setting}
**Orientation:** ${formData.orientation}
**Pace:** ${formData.pace}
**Spiciness:** ${formData.spiciness}

---

## Chapter 1: The Beginning

*The elegant mahogany doors of the ${formData.setting?.toLowerCase()} swung open, revealing a world where passion and desire danced in the shadows of sophistication.*

Sarah's heart raced as she stepped into the opulent space, her emerald dress catching the warm amber light of the crystal chandeliers. The ${formData.tone?.toLowerCase()} atmosphere enveloped her like silk, promising secrets and pleasures beyond her wildest imagination.

"You came," a deep voice whispered behind her, sending shivers down her spine. She turned to find Marcus, his piercing blue eyes holding mysteries that made her breath catch.

The ${formData.pace?.toLowerCase()} tension between them was palpable, electric currents dancing in the space that separated their bodies. This was no ordinary encounter—this was the beginning of something that would consume them both.

*As their eyes met across the room, time seemed to slow. The ${formData.spiciness?.toLowerCase()} promise of what was to come hung in the air like the finest perfume, intoxicating and irresistible.*

"I've been waiting for you," he continued, his voice a velvet caress against her senses. "Tonight, everything changes."

---

✨ **This is a premium story preview!**

*Connect your OpenAI API key in settings to unlock full AI-powered story generation with rich character development, detailed scenes, and captivating plot twists tailored specifically to your preferences.*

**What you'll get with full AI generation:**
- 📖 Complete story chapters (2,000-5,000 words)
- 🎭 Deep character development and backstories
- 🔥 Detailed intimate scenes matching your spiciness level
- 🌟 Professional-quality narrative and dialogue
- 🎨 Rich atmospheric descriptions and world-building`);

      setIsGenerating(false);
      toast.success('Story preview generated successfully!');
    }, 2000);
  };

  const handleRegenerate = async () => {
    if (!nextDirection) {
      toast.error('Please select a direction for the story');
      return;
    }

    // Check credits for enhancement
    if (!CreditManager.canUseFeature('storyEnhancement')) {
      setShowCreditDialog(true);
      return;
    }

    // Deduct credits for story enhancement
    if (!CreditManager.deductCredits(CREDIT_COSTS.storyEnhancement)) {
      setShowCreditDialog(true);
      return;
    }

    setIsRegenerating(true);
    updateCredits(); // Update UI

    // Simulate API call delay
    setTimeout(() => {
      // Generate a simple enhanced version based on the selected direction
      let enhancement = '';
      switch (nextDirection) {
        case 'Build tension and suspense':
          enhancement = '\n\n## Chapter 2: Rising Tension\n\nThe air between them grew thick with unspoken desires. Every glance, every accidental touch, sent sparks flying through their veins. The world around them faded into oblivion as they danced on the edge of something dangerous and intoxicating.\n\n*"What are we doing?" she whispered, her voice barely audible over the pounding of her heart.*\n\nHe pulled her closer, his breath warm against her ear. "Something we both want... something we both need."';
          break;
        case 'Introduce romance and passion':
          enhancement = '\n\n## Chapter 2: Sparks Ignite\n\nAs their conversation deepened, so did the connection between them. Shared laughter turned to lingering gazes, innocent touches became deliberate caresses. The chemistry was undeniable, electric, promising nights of passion and mornings of tender intimacy.\n\n*"I haven\'t felt this alive in years," she confessed, her fingers tracing patterns on his arm.*\n\n"Neither have I," he replied, capturing her hand and bringing it to his lips. "You make me want to be reckless."';
          break;
        case 'Add conflict and drama':
          enhancement = '\n\n## Chapter 2: Complications Arise\n\nJust as their connection began to blossom, shadows from the past threatened to tear them apart. Secrets long buried surfaced, creating rifts that tested the fragile bond they were building. Trust became a precious commodity, and jealousy reared its ugly head.\n\n*"You don\'t understand," she pleaded, tears glistening in her eyes.*\n\n"Then help me understand," he demanded, his voice laced with frustration and fear of losing what they\'d found.';
          break;
        case 'Develop characters deeply':
          enhancement = '\n\n## Chapter 2: Hidden Depths\n\nBeneath the surface attraction lay layers of complexity that neither had anticipated. Childhood wounds, past heartbreaks, and deeply held dreams began to surface as they shared their stories. Vulnerability became their greatest strength, forging a connection deeper than mere physical desire.\n\n*"I\'ve never told anyone that before," she admitted, surprised by her own openness.*\n\n"Your trust means everything to me," he replied, his eyes filled with genuine affection and understanding.';
          break;
        case 'Create steamy intimate scenes':
          enhancement = '\n\n## Chapter 2: Surrender to Desire\n\nThe tension that had been building finally broke in a cascade of passion. Clothes were shed with urgent need, skin met skin in a dance as old as time. Their bodies moved in perfect harmony, exploring, discovering, surrendering to the fire that consumed them both.\n\n*Every touch ignited sparks, every kiss deepened the connection. They lost themselves in each other, finding solace and ecstasy in their shared vulnerability.*';
          break;
        default:
          enhancement = '\n\n## Chapter 2: Moving Forward\n\nAs their story continued to unfold, new possibilities emerged. Challenges were met with courage, joys were savored with gratitude. The path ahead held both uncertainty and promise, but together they felt ready for whatever came next.';
      }

      setStory(story + enhancement);
      setIsRegenerating(false);
      toast.success('Story enhanced successfully!');
    }, 2000);
  };

  const handlePublish = () => {
    if (!story) return;
    
    const lines = story.split('\n');
    const titleLine = lines.find(line => line.startsWith('#') || line.includes('Chapter'));
    const defaultTitle = 'In the pulsating heart of...';
    
    setPublishData({
      title: defaultTitle,
      coverImage: null,
      generateAICover: false
    });
    setShowPublishDialog(true);
  };

  const handleFinalPublish = () => {
    const permalink = publishData.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50);
    
    toast.success('Story published successfully!');
    setShowPublishDialog(false);
    router.push(`/story/${permalink}`);
  };

  const handleSaveEdit = () => {
    if (!editTitle.trim() || !editContent.trim()) {
      toast.error('Please fill in both title and content');
      return;
    }

    if (!id) {
      toast.error('Story ID is missing');
      return;
    }

    try {
      const publishedStories = safeParseJSON<any[]>('publishedStories', []);
      const updatedStories = publishedStories.map((story: any) => 
        story.id.toString() === id.toString() 
          ? { 
              ...story, 
              title: editTitle, 
              content: editContent, 
              coverImage: editImage || story.coverImage,
              publishedAt: new Date().toISOString()
            }
          : story
      );
      
      safeSetJSON('publishedStories', updatedStories);
      toast.success('Story updated successfully!');
      router.push('/library');
    } catch (error) {
      console.error('Error saving edited story:', error);
      toast.error('Failed to save changes');
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setEditImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateAICover = async () => {
    setIsGeneratingCover(true);
    setTimeout(() => {
      toast.success('AI cover generated successfully!');
      setIsGeneratingCover(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border dark:border-slate-700 overflow-hidden">

            {/* Story Content */}
            <div className="p-8">
              {isEditMode ? (
                // Edit Mode UI
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Edit Story</h2>
                    <Button 
                      onClick={handleSaveEdit}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Save Changes
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-semibold mb-2 block">Story Title</Label>
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Enter story title..."
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Label className="text-sm font-semibold mb-2 block">Story Content</Label>
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Write your story content here..."
                        className="w-full min-h-[400px]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                // Original Story Generation UI
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="h-12 w-12 animate-spin text-pink-500 mb-4" />
                  <h3 className="text-xl font-semibold mb-2 dark:text-white">✨ Crafting Your Premium Story</h3>
                  <p className="text-gray-600 dark:text-slate-300 text-center max-w-md">
                    Our AI is weaving together your preferences to create a personalized, engaging story just for you...
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {!isEditMode && (
              <div className="bg-gradient-to-r from-gray-50 to-purple-50 dark:from-slate-800 dark:to-slate-700 p-6 border-t dark:border-slate-600">
                <div className="flex flex-wrap gap-4 justify-center">
                  <Button
                    onClick={() => toast.info('✏️ Edit mode activated')}
                    variant="outline"
                    className="flex items-center border-2 hover:border-pink-300 dark:border-slate-600 dark:text-white"
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Story
                  </Button>
                  
                  <Button
                    onClick={handleRegenerate}
                    disabled={isRegenerating || !story || !nextDirection}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex items-center"
                  >
                    {isRegenerating ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCcw className="mr-2 h-4 w-4" />
                    )}
                    Enhance Story
                  </Button>
                  
                  <Button
                    onClick={handlePublish}
                    disabled={!story}
                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white flex items-center px-6"
                  >
                    <Send className="mr-2 h-4 w-4" />
                    Publish Story
                  </Button>
                </div>
              </div>
            )}

            {/* Next Direction */}
            {!isEditMode && (
              <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-700">
                <h3 className="text-lg font-semibold mb-4 text-center dark:text-white">📚 Choose the next direction:</h3>
                <RadioGroup value={nextDirection} onValueChange={setNextDirection}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {nextDirectionOptions.map((option) => (
                      <div key={option} className="flex items-center space-x-3 p-4 rounded-xl border-2 hover:bg-white/50 dark:hover:bg-slate-600/50 transition-all dark:border-slate-600">
                        <RadioGroupItem value={option} id={option} />
                        <Label htmlFor={option} className="flex-1 cursor-pointer font-medium dark:text-white">{option}</Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Publish Dialog */}
      <Dialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
        <DialogContent className="max-w-lg dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center dark:text-white">📚 Publish Your Story</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div>
              <Label htmlFor="title" className="text-sm font-semibold dark:text-white">Story Title</Label>
              <Input
                id="title"
                value={publishData.title}
                onChange={(e) => setPublishData({...publishData, title: e.target.value})}
                placeholder="In the pulsating heart of..."
                className="mt-2 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              />
            </div>

            <div>
              <Label className="text-sm font-semibold dark:text-white">Cover Image</Label>
              <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">Choose a cover image for your story (optional)</p>
              
              <Tabs defaultValue="upload" className="w-full">
                <TabsList className="grid w-full grid-cols-2 dark:bg-slate-700">
                  <TabsTrigger value="upload" className="dark:text-white">Upload Image</TabsTrigger>
                  <TabsTrigger value="ai" className="dark:text-white">Generate with AI</TabsTrigger>
                </TabsList>
                
                <TabsContent value="upload" className="space-y-3">
                  <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-slate-300">Choose a file or drag and drop</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">Image (4MB)</p>
                    <Button variant="outline" className="mt-3 dark:border-slate-600 dark:text-white">
                      Choose File
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="ai" className="space-y-3">
                  <div className="text-center p-6 border rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-700 dark:border-slate-600">
                    <Sparkles className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-slate-300 mb-4">
                      AI will generate a cover image based on your story content
                    </p>
                    <Button 
                      onClick={handleGenerateAICover}
                      disabled={isGeneratingCover}
                      className="bg-gradient-to-r from-purple-500 to-pink-500"
                    >
                      {isGeneratingCover ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Wand2 className="mr-2 h-4 w-4" />
                          Generate Cover Image
                        </>
                      )}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button variant="outline" onClick={() => setShowPublishDialog(false)} className="dark:border-slate-600 dark:text-white">
                Cancel
              </Button>
              <Button 
                onClick={handleFinalPublish}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6"
              >
                Publish Story
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Credit Purchase Dialog */}
      <Dialog open={showCreditDialog} onOpenChange={setShowCreditDialog}>
        <DialogContent className="max-w-md dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center dark:text-white">
              <Zap className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
              Insufficient Credits
            </DialogTitle>
          </DialogHeader>
          <div className="text-center space-y-6">
            <p className="text-gray-600 dark:text-slate-300">
              You need more credits to continue. Choose a package below:
            </p>

            <div className="space-y-4">
              {/* Credit Packages */}
              <div className="border border-yellow-200 dark:border-yellow-600 rounded-lg p-4 bg-yellow-50 dark:bg-yellow-900/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900 dark:text-white">100 Credits</span>
                  <span className="text-yellow-600 dark:text-yellow-300 font-bold">$2.99</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Perfect for trying out features</p>
                <Button size="sm" className="w-full mt-3 bg-yellow-600 hover:bg-yellow-700 text-white">
                  Purchase
                </Button>
              </div>

              <div className="border border-purple-200 dark:border-purple-600 rounded-lg p-4 bg-purple-50 dark:bg-purple-900/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900 dark:text-white">250 Credits</span>
                  <span className="text-purple-600 dark:text-purple-300 font-bold">$6.99</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Most popular - Save 15%</p>
                <Button size="sm" className="w-full mt-3 bg-purple-600 hover:bg-purple-700 text-white">
                  Purchase
                </Button>
              </div>

              <div className="border border-pink-200 dark:border-pink-600 rounded-lg p-4 bg-pink-50 dark:bg-pink-900/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900 dark:text-white">500 Credits</span>
                  <span className="text-pink-600 dark:text-pink-300 font-bold">$12.99</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Best value - Save 25%</p>
                <Button size="sm" className="w-full mt-3 bg-pink-600 hover:bg-pink-700 text-white">
                  Purchase
                </Button>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button variant="outline" onClick={() => setShowCreditDialog(false)} className="flex-1 dark:border-slate-600 dark:text-white">
                Cancel
              </Button>
              <Button 
                onClick={() => router.push('/home')}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                View Plans
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default EditStory;
