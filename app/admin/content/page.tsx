'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Loader2, FileText, Home, Info, Settings } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ContentData {
  hero?: {
    welcomeText?: string;
    title1?: string;
    title2?: string;
    description?: string;
    ctaButton?: string;
    ctaButtonSecondary?: string;
  };
  footer?: {
    description?: string;
    copyright?: string;
    disclaimer?: string;
    footerNote?: string;
  };
  howItWorks?: {
    title?: string;
    subtitle?: string;
    steps?: Array<{
      title?: string;
      description?: string;
    }>;
  };
  about?: {
    heroTitle?: string;
    heroDescription?: string;
    whyWeCreatedTitle?: string;
    whyWeCreatedDescription?: string;
    personalizedTitle?: string;
    personalizedSubtitle?: string;
    personalizedFeatures?: Array<{
      title?: string;
      description?: string;
    }>;
    commitmentTitle?: string;
    commitmentDescription1?: string;
    commitmentDescription2?: string;
    perfectStoryTitle?: string;
    perfectStorySubtitle?: string;
    perfectStoryDescription?: string;
  };
  contact?: {
    heroTitle?: string;
    heroSubtitle?: string;
    heroDescription?: string;
    formTitle?: string;
    contactInfoTitle?: string;
    email?: string;
    phone?: string;
    address?: string;
    businessHoursTitle?: string;
    businessHours?: string[];
  };
  featuredStories?: {
    title?: string;
    subtitle?: string;
  };
  blogCarousel?: {
    title?: string;
    subtitle?: string;
  };
  testimonials?: {
    title?: string;
    subtitle?: string;
  };
  storyGenerator?: {
    title?: string;
    description?: string;
    cardTitle?: string;
    cardDescription?: string;
    whatYouGetTitle?: string;
    whatYouGet?: string[];
    perfectForTitle?: string;
    perfectFor?: string[];
    buttonText?: string;
    footerText?: string;
  };
  howToGenerate?: {
    title?: string;
    description?: string;
    steps?: Array<{
      title?: string;
      description?: string;
    }>;
    buttonText?: string;
  };
  popularStories?: {
    title?: string;
  };
  smutAIForEveryone?: {
    title?: string;
    subtitle?: string;
    personalUseTitle?: string;
    personalUseFeatures?: Array<{
      title?: string;
      description?: string;
    }>;
    professionalUseTitle?: string;
    professionalUseFeatures?: Array<{
      title?: string;
      description?: string;
    }>;
  };
  whyChooseUs?: {
    title?: string;
    subtitle?: string;
    features?: Array<{
      title?: string;
      description?: string;
    }>;
  };
  stats?: {
    stats?: Array<{
      label?: string;
      value?: string;
    }>;
  };
}

export default function AdminContentManagement() {
  const [content, setContent] = useState<ContentData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/content?t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (response.ok) {
        const data = await response.json();
        setContent(data.content || {});
      } else {
        toast({
          title: 'Error',
          description: 'Failed to load content',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error loading content:', error);
      toast({
        title: 'Error',
        description: 'Failed to load content',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const saveContent = async (section: string, sectionData: any) => {
    try {
      setSaving(true);
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          section,
          content: sectionData
        })
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: 'Success',
          description: 'Content saved successfully!',
        });
        // Update local state
        // Dispatch custom event to notify frontend components to refresh
        window.dispatchEvent(new CustomEvent('contentUpdated'));
        setContent(prev => ({
          ...prev,
          [section]: sectionData
        }));
      } else {
        const error = await response.json();
        console.error('Save error:', error);
        
        // Show detailed error message
        let errorMessage = error.error || error.message || 'Failed to save content';
        let errorDescription = '';
        
        if (error.instructions && Array.isArray(error.instructions)) {
          errorDescription = error.instructions.join('\n');
        } else if (error.message) {
          errorDescription = error.message;
        }
        
        // Show toast with error
        toast({
          title: error.error || 'Error',
          description: errorMessage,
          variant: 'destructive',
          duration: 10000
        });
        
        // Also show alert with detailed instructions if available
        if (error.instructions && error.instructions.length > 0) {
          setTimeout(() => {
            alert(
              `Error: ${error.error || 'Failed to save content'}\n\n` +
              `Details: ${error.message || ''}\n\n` +
              `Instructions:\n${error.instructions.join('\n')}\n\n` +
              `Error Code: ${error.errorCode || 'N/A'}`
            );
          }, 500);
        }
      }
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: 'Error',
        description: 'Failed to save content',
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  const updateHeroField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      hero: {
        ...prev.hero,
        [field]: value
      }
    }));
  };

  const updateFooterField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      footer: {
        ...prev.footer,
        [field]: value
      }
    }));
  };

  const updateHowItWorksField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      howItWorks: {
        ...prev.howItWorks,
        [field]: value
      }
    }));
  };

  const updateHowItWorksStep = (index: number, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      howItWorks: {
        ...prev.howItWorks,
        steps: prev.howItWorks?.steps?.map((step, i) => 
          i === index ? { ...step, [field]: value } : step
        ) || []
      }
    }));
  };

  const updateAboutField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      about: {
        ...prev.about,
        [field]: value
      }
    }));
  };

  const updateAboutFeature = (index: number, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      about: {
        ...prev.about,
        personalizedFeatures: prev.about?.personalizedFeatures?.map((feature, i) => 
          i === index ? { ...feature, [field]: value } : feature
        ) || []
      }
    }));
  };

  const updateContactField = (field: string, value: string | string[]) => {
    setContent(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value
      }
    }));
  };

  const updateContactBusinessHour = (index: number, value: string) => {
    setContent(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        businessHours: prev.contact?.businessHours?.map((hour, i) => 
          i === index ? value : hour
        ) || []
      }
    }));
  };

  const updateHomepageField = (section: string, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof ContentData],
        [field]: value
      }
    }));
  };

  const updateStoryGeneratorField = (field: string, value: string | string[]) => {
    setContent(prev => ({
      ...prev,
      storyGenerator: {
        ...prev.storyGenerator,
        [field]: value
      }
    }));
  };

  const updateStoryGeneratorList = (listType: 'whatYouGet' | 'perfectFor', index: number, value: string) => {
    setContent(prev => ({
      ...prev,
      storyGenerator: {
        ...prev.storyGenerator,
        [listType]: prev.storyGenerator?.[listType]?.map((item, i) => 
          i === index ? value : item
        ) || []
      }
    }));
  };

  const updateHowToGenerateField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      howToGenerate: {
        ...prev.howToGenerate,
        [field]: value
      }
    }));
  };

  const updateHowToGenerateStep = (index: number, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      howToGenerate: {
        ...prev.howToGenerate,
        steps: prev.howToGenerate?.steps?.map((step, i) => 
          i === index ? { ...step, [field]: value } : step
        ) || []
      }
    }));
  };

  const updatePopularStoriesField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      popularStories: {
        ...prev.popularStories,
        [field]: value
      }
    }));
  };

  const updateSmutAIForEveryoneField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      smutAIForEveryone: {
        ...prev.smutAIForEveryone,
        [field]: value
      }
    }));
  };

  const updateSmutAIFeature = (type: 'personalUseFeatures' | 'professionalUseFeatures', index: number, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      smutAIForEveryone: {
        ...prev.smutAIForEveryone,
        [type]: prev.smutAIForEveryone?.[type]?.map((feature, i) => 
          i === index ? { ...feature, [field]: value } : feature
        ) || []
      }
    }));
  };

  const updateWhyChooseUsField = (field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      whyChooseUs: {
        ...prev.whyChooseUs,
        [field]: value
      }
    }));
  };

  const updateWhyChooseUsFeature = (index: number, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      whyChooseUs: {
        ...prev.whyChooseUs,
        features: prev.whyChooseUs?.features?.map((feature, i) => 
          i === index ? { ...feature, [field]: value } : feature
        ) || []
      }
    }));
  };

  const updateStatsField = (index: number, field: string, value: string) => {
    setContent(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        stats: prev.stats?.stats?.map((stat, i) => 
          i === index ? { ...stat, [field]: value } : stat
        ) || []
      }
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Content</h3>
          <p className="text-gray-600">Fetching frontend content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Frontend Content Management</h1>
          <p className="text-gray-600 mt-1">Edit and manage all frontend content easily</p>
        </div>
        <Button 
          onClick={() => saveContent(activeTab, content[activeTab as keyof ContentData])}
          disabled={saving}
          className="w-full sm:w-auto"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </>
          )}
        </Button>
      </div>

      {/* Content Editor Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="hero">
            <Home className="h-4 w-4 mr-2" />
            Hero
          </TabsTrigger>
          <TabsTrigger value="footer">
            <FileText className="h-4 w-4 mr-2" />
            Footer
          </TabsTrigger>
          <TabsTrigger value="howItWorks">
            <Settings className="h-4 w-4 mr-2" />
            How It Works
          </TabsTrigger>
          <TabsTrigger value="about">
            <Info className="h-4 w-4 mr-2" />
            About
          </TabsTrigger>
          <TabsTrigger value="contact">
            <FileText className="h-4 w-4 mr-2" />
            Contact
          </TabsTrigger>
          <TabsTrigger value="homepage">
            <Home className="h-4 w-4 mr-2" />
            Homepage
          </TabsTrigger>
        </TabsList>

        {/* Hero Section Editor */}
        <TabsContent value="hero" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="welcomeText">Welcome Text</Label>
                <Input
                  id="welcomeText"
                  value={content.hero?.welcomeText || ''}
                  onChange={(e) => updateHeroField('welcomeText', e.target.value)}
                  placeholder="Welcome to Smut Story Finder!"
                />
              </div>
              <div>
                <Label htmlFor="title1">Title Line 1</Label>
                <Input
                  id="title1"
                  value={content.hero?.title1 || ''}
                  onChange={(e) => updateHeroField('title1', e.target.value)}
                  placeholder="Safe, Secure & Private"
                />
              </div>
              <div>
                <Label htmlFor="title2">Title Line 2</Label>
                <Input
                  id="title2"
                  value={content.hero?.title2 || ''}
                  onChange={(e) => updateHeroField('title2', e.target.value)}
                  placeholder="AI Smut Story Generation"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={content.hero?.description || ''}
                  onChange={(e) => updateHeroField('description', e.target.value)}
                  placeholder="Your privacy is important to us..."
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="ctaButton">Primary Button Text</Label>
                <Input
                  id="ctaButton"
                  value={content.hero?.ctaButton || ''}
                  onChange={(e) => updateHeroField('ctaButton', e.target.value)}
                  placeholder="Start Creating"
                />
              </div>
              <div>
                <Label htmlFor="ctaButtonSecondary">Secondary Button Text</Label>
                <Input
                  id="ctaButtonSecondary"
                  value={content.hero?.ctaButtonSecondary || ''}
                  onChange={(e) => updateHeroField('ctaButtonSecondary', e.target.value)}
                  placeholder="Explore Stories"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Footer Editor */}
        <TabsContent value="footer" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Footer Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="footerDescription">Description</Label>
                <Textarea
                  id="footerDescription"
                  value={content.footer?.description || ''}
                  onChange={(e) => updateFooterField('description', e.target.value)}
                  placeholder="Smut Story Finder is a top AI-driven platform..."
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="copyright">Copyright Text</Label>
                <Input
                  id="copyright"
                  value={content.footer?.copyright || ''}
                  onChange={(e) => updateFooterField('copyright', e.target.value)}
                  placeholder="© 2024 SmutStoryFinder.ai. All rights reserved."
                />
              </div>
              <div>
                <Label htmlFor="disclaimer">Disclaimer</Label>
                <Input
                  id="disclaimer"
                  value={content.footer?.disclaimer || ''}
                  onChange={(e) => updateFooterField('disclaimer', e.target.value)}
                  placeholder="🔞 this is demo contnet."
                />
              </div>
              <div>
                <Label htmlFor="footerNote">Footer Note</Label>
                <Textarea
                  id="footerNote"
                  value={content.footer?.footerNote || ''}
                  onChange={(e) => updateFooterField('footerNote', e.target.value)}
                  placeholder="SmutStoryFinder.ai uses advanced AI technology..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* How It Works Editor */}
        <TabsContent value="howItWorks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>How It Works Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="howItWorksTitle">Title</Label>
                <Input
                  id="howItWorksTitle"
                  value={content.howItWorks?.title || ''}
                  onChange={(e) => updateHowItWorksField('title', e.target.value)}
                  placeholder="How It Works"
                />
              </div>
              <div>
                <Label htmlFor="howItWorksSubtitle">Subtitle</Label>
                <Input
                  id="howItWorksSubtitle"
                  value={content.howItWorks?.subtitle || ''}
                  onChange={(e) => updateHowItWorksField('subtitle', e.target.value)}
                  placeholder="Create your perfect story in just a few simple steps"
                />
              </div>
              <div className="space-y-4">
                <Label>Steps</Label>
                {(content.howItWorks?.steps || Array(4).fill({})).map((step, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`step${index}Title`}>Step {index + 1} Title</Label>
                        <Input
                          id={`step${index}Title`}
                          value={step.title || ''}
                          onChange={(e) => updateHowItWorksStep(index, 'title', e.target.value)}
                          placeholder={`Step ${index + 1} title`}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`step${index}Description`}>Step {index + 1} Description</Label>
                        <Textarea
                          id={`step${index}Description`}
                          value={step.description || ''}
                          onChange={(e) => updateHowItWorksStep(index, 'description', e.target.value)}
                          placeholder={`Step ${index + 1} description`}
                          rows={2}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Page Editor */}
        <TabsContent value="about" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>About Page - Hero Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="aboutHeroTitle">Hero Title (use \n for new lines)</Label>
                <Textarea
                  id="aboutHeroTitle"
                  value={content.about?.heroTitle || ''}
                  onChange={(e) => updateAboutField('heroTitle', e.target.value)}
                  placeholder="Our Story: Smut Story Finder\nHey there! We're\nHere?"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="aboutHeroDescription">Hero Description</Label>
                <Textarea
                  id="aboutHeroDescription"
                  value={content.about?.heroDescription || ''}
                  onChange={(e) => updateAboutField('heroDescription', e.target.value)}
                  placeholder="Welcome to SmutStoryFinder.ai! Launched in 2025..."
                  rows={5}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why We Created Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="whyWeCreatedTitle">Title</Label>
                <Input
                  id="whyWeCreatedTitle"
                  value={content.about?.whyWeCreatedTitle || ''}
                  onChange={(e) => updateAboutField('whyWeCreatedTitle', e.target.value)}
                  placeholder="Why We Created Smut Story Finder?"
                />
              </div>
              <div>
                <Label htmlFor="whyWeCreatedDescription">Description</Label>
                <Textarea
                  id="whyWeCreatedDescription"
                  value={content.about?.whyWeCreatedDescription || ''}
                  onChange={(e) => updateAboutField('whyWeCreatedDescription', e.target.value)}
                  placeholder="We created SmutStoryFinder.ai to make discovering..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Personalized Experiences Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="personalizedTitle">Title</Label>
                <Input
                  id="personalizedTitle"
                  value={content.about?.personalizedTitle || ''}
                  onChange={(e) => updateAboutField('personalizedTitle', e.target.value)}
                  placeholder="Crafting Personalized Adult Story Experiences"
                />
              </div>
              <div>
                <Label htmlFor="personalizedSubtitle">Subtitle</Label>
                <Textarea
                  id="personalizedSubtitle"
                  value={content.about?.personalizedSubtitle || ''}
                  onChange={(e) => updateAboutField('personalizedSubtitle', e.target.value)}
                  placeholder="We are dedicated to creating..."
                  rows={2}
                />
              </div>
              <div className="space-y-4">
                <Label>Features</Label>
                {(content.about?.personalizedFeatures || Array(3).fill({})).map((feature, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`feature${index}Title`}>Feature {index + 1} Title</Label>
                        <Input
                          id={`feature${index}Title`}
                          value={feature.title || ''}
                          onChange={(e) => updateAboutFeature(index, 'title', e.target.value)}
                          placeholder={`Feature ${index + 1} title`}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`feature${index}Description`}>Feature {index + 1} Description</Label>
                        <Textarea
                          id={`feature${index}Description`}
                          value={feature.description || ''}
                          onChange={(e) => updateAboutFeature(index, 'description', e.target.value)}
                          placeholder={`Feature ${index + 1} description`}
                          rows={2}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Commitment to Quality Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="commitmentTitle">Title</Label>
                <Input
                  id="commitmentTitle"
                  value={content.about?.commitmentTitle || ''}
                  onChange={(e) => updateAboutField('commitmentTitle', e.target.value)}
                  placeholder="Our Commitment to Quality Content"
                />
              </div>
              <div>
                <Label htmlFor="commitmentDescription1">Description Paragraph 1</Label>
                <Textarea
                  id="commitmentDescription1"
                  value={content.about?.commitmentDescription1 || ''}
                  onChange={(e) => updateAboutField('commitmentDescription1', e.target.value)}
                  placeholder="We are dedicated to providing..."
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="commitmentDescription2">Description Paragraph 2</Label>
                <Textarea
                  id="commitmentDescription2"
                  value={content.about?.commitmentDescription2 || ''}
                  onChange={(e) => updateAboutField('commitmentDescription2', e.target.value)}
                  placeholder="We believe in offering..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Perfect Story Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="perfectStoryTitle">Title</Label>
                <Input
                  id="perfectStoryTitle"
                  value={content.about?.perfectStoryTitle || ''}
                  onChange={(e) => updateAboutField('perfectStoryTitle', e.target.value)}
                  placeholder="Perfect Smut Story: Just for You"
                />
              </div>
              <div>
                <Label htmlFor="perfectStorySubtitle">Subtitle</Label>
                <Input
                  id="perfectStorySubtitle"
                  value={content.about?.perfectStorySubtitle || ''}
                  onChange={(e) => updateAboutField('perfectStorySubtitle', e.target.value)}
                  placeholder="A New Era of AI Adult Story Discovery"
                />
              </div>
              <div>
                <Label htmlFor="perfectStoryDescription">Description</Label>
                <Textarea
                  id="perfectStoryDescription"
                  value={content.about?.perfectStoryDescription || ''}
                  onChange={(e) => updateAboutField('perfectStoryDescription', e.target.value)}
                  placeholder="We create unique smut AI stories..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Page Editor */}
        <TabsContent value="contact" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Page - Hero Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="contactHeroTitle">Title</Label>
                <Input
                  id="contactHeroTitle"
                  value={content.contact?.heroTitle || ''}
                  onChange={(e) => updateContactField('heroTitle', e.target.value)}
                  placeholder="Contact Us"
                />
              </div>
              <div>
                <Label htmlFor="contactHeroSubtitle">Subtitle</Label>
                <Input
                  id="contactHeroSubtitle"
                  value={content.contact?.heroSubtitle || ''}
                  onChange={(e) => updateContactField('heroSubtitle', e.target.value)}
                  placeholder="We'd love to hear from you!"
                />
              </div>
              <div>
                <Label htmlFor="contactHeroDescription">Description</Label>
                <Textarea
                  id="contactHeroDescription"
                  value={content.contact?.heroDescription || ''}
                  onChange={(e) => updateContactField('heroDescription', e.target.value)}
                  placeholder="Have questions, feedback, or need support?"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="formTitle">Form Title</Label>
                <Input
                  id="formTitle"
                  value={content.contact?.formTitle || ''}
                  onChange={(e) => updateContactField('formTitle', e.target.value)}
                  placeholder="Send us a message"
                />
              </div>
              <div>
                <Label htmlFor="contactInfoTitle">Contact Info Title</Label>
                <Input
                  id="contactInfoTitle"
                  value={content.contact?.contactInfoTitle || ''}
                  onChange={(e) => updateContactField('contactInfoTitle', e.target.value)}
                  placeholder="Get in touch"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={content.contact?.email || ''}
                  onChange={(e) => updateContactField('email', e.target.value)}
                  placeholder="support@storygen.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={content.contact?.phone || ''}
                  onChange={(e) => updateContactField('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <Label htmlFor="address">Address (use \n for new lines)</Label>
                <Textarea
                  id="address"
                  value={content.contact?.address || ''}
                  onChange={(e) => updateContactField('address', e.target.value)}
                  placeholder="123 Story Street\nCreative City, CC 12345\nUnited States"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="businessHoursTitle">Business Hours Title</Label>
                <Input
                  id="businessHoursTitle"
                  value={content.contact?.businessHoursTitle || ''}
                  onChange={(e) => updateContactField('businessHoursTitle', e.target.value)}
                  placeholder="Business Hours"
                />
              </div>
              <div className="space-y-2">
                <Label>Business Hours</Label>
                {(content.contact?.businessHours || Array(3).fill('')).map((hour, index) => (
                  <Input
                    key={index}
                    value={hour || ''}
                    onChange={(e) => updateContactBusinessHour(index, e.target.value)}
                    placeholder={`Business hour ${index + 1}`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Homepage Sections Editor */}
        <TabsContent value="homepage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Featured Stories Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="featuredStoriesTitle">Title</Label>
                <Input
                  id="featuredStoriesTitle"
                  value={content.featuredStories?.title || ''}
                  onChange={(e) => updateHomepageField('featuredStories', 'title', e.target.value)}
                  placeholder="Featured Stories"
                />
              </div>
              <div>
                <Label htmlFor="featuredStoriesSubtitle">Subtitle</Label>
                <Input
                  id="featuredStoriesSubtitle"
                  value={content.featuredStories?.subtitle || ''}
                  onChange={(e) => updateHomepageField('featuredStories', 'subtitle', e.target.value)}
                  placeholder="Discover the most popular and highly-rated stories..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Blog Carousel Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="blogCarouselTitle">Title</Label>
                <Input
                  id="blogCarouselTitle"
                  value={content.blogCarousel?.title || ''}
                  onChange={(e) => updateHomepageField('blogCarousel', 'title', e.target.value)}
                  placeholder="Latest from Our Blog"
                />
              </div>
              <div>
                <Label htmlFor="blogCarouselSubtitle">Subtitle</Label>
                <Input
                  id="blogCarouselSubtitle"
                  value={content.blogCarousel?.subtitle || ''}
                  onChange={(e) => updateHomepageField('blogCarousel', 'subtitle', e.target.value)}
                  placeholder="Insights, tips, and inspiration..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Testimonials Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="testimonialsTitle">Title</Label>
                <Input
                  id="testimonialsTitle"
                  value={content.testimonials?.title || ''}
                  onChange={(e) => updateHomepageField('testimonials', 'title', e.target.value)}
                  placeholder="What Our Users Say"
                />
              </div>
              <div>
                <Label htmlFor="testimonialsSubtitle">Subtitle</Label>
                <Input
                  id="testimonialsSubtitle"
                  value={content.testimonials?.subtitle || ''}
                  onChange={(e) => updateHomepageField('testimonials', 'subtitle', e.target.value)}
                  placeholder="Join thousands of satisfied readers..."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Story Generator Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="storyGeneratorTitle">Title</Label>
                <Input
                  id="storyGeneratorTitle"
                  value={content.storyGenerator?.title || ''}
                  onChange={(e) => updateStoryGeneratorField('title', e.target.value)}
                  placeholder="AI Story Generator"
                />
              </div>
              <div>
                <Label htmlFor="storyGeneratorDescription">Description</Label>
                <Textarea
                  id="storyGeneratorDescription"
                  value={content.storyGenerator?.description || ''}
                  onChange={(e) => updateStoryGeneratorField('description', e.target.value)}
                  placeholder="Tell us what you're in the mood for..."
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="storyGeneratorCardTitle">Card Title</Label>
                <Input
                  id="storyGeneratorCardTitle"
                  value={content.storyGenerator?.cardTitle || ''}
                  onChange={(e) => updateStoryGeneratorField('cardTitle', e.target.value)}
                  placeholder="Premium Story Generator"
                />
              </div>
              <div>
                <Label htmlFor="storyGeneratorCardDescription">Card Description</Label>
                <Textarea
                  id="storyGeneratorCardDescription"
                  value={content.storyGenerator?.cardDescription || ''}
                  onChange={(e) => updateStoryGeneratorField('cardDescription', e.target.value)}
                  placeholder="Create personalized, high-quality adult stories..."
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="whatYouGetTitle">What You Get Title</Label>
                <Input
                  id="whatYouGetTitle"
                  value={content.storyGenerator?.whatYouGetTitle || ''}
                  onChange={(e) => updateStoryGeneratorField('whatYouGetTitle', e.target.value)}
                  placeholder="✨ What You Get:"
                />
              </div>
              <div className="space-y-2">
                <Label>What You Get Items</Label>
                {(content.storyGenerator?.whatYouGet || Array(5).fill('')).map((item, index) => (
                  <Input
                    key={index}
                    value={item || ''}
                    onChange={(e) => updateStoryGeneratorList('whatYouGet', index, e.target.value)}
                    placeholder={`Item ${index + 1}`}
                  />
                ))}
              </div>
              <div>
                <Label htmlFor="perfectForTitle">Perfect For Title</Label>
                <Input
                  id="perfectForTitle"
                  value={content.storyGenerator?.perfectForTitle || ''}
                  onChange={(e) => updateStoryGeneratorField('perfectForTitle', e.target.value)}
                  placeholder="🎯 Perfect For:"
                />
              </div>
              <div className="space-y-2">
                <Label>Perfect For Items</Label>
                {(content.storyGenerator?.perfectFor || Array(5).fill('')).map((item, index) => (
                  <Input
                    key={index}
                    value={item || ''}
                    onChange={(e) => updateStoryGeneratorList('perfectFor', index, e.target.value)}
                    placeholder={`Item ${index + 1}`}
                  />
                ))}
              </div>
              <div>
                <Label htmlFor="storyGeneratorButtonText">Button Text</Label>
                <Input
                  id="storyGeneratorButtonText"
                  value={content.storyGenerator?.buttonText || ''}
                  onChange={(e) => updateStoryGeneratorField('buttonText', e.target.value)}
                  placeholder="Start Creating Your Story"
                />
              </div>
              <div>
                <Label htmlFor="storyGeneratorFooterText">Footer Text</Label>
                <Input
                  id="storyGeneratorFooterText"
                  value={content.storyGenerator?.footerText || ''}
                  onChange={(e) => updateStoryGeneratorField('footerText', e.target.value)}
                  placeholder="🔒 100% Private & Secure • No Account Required to Start"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How to Generate Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="howToGenerateTitle">Title</Label>
                <Input
                  id="howToGenerateTitle"
                  value={content.howToGenerate?.title || ''}
                  onChange={(e) => updateHowToGenerateField('title', e.target.value)}
                  placeholder="How to Generate Good Smut Stories?"
                />
              </div>
              <div>
                <Label htmlFor="howToGenerateDescription">Description</Label>
                <Textarea
                  id="howToGenerateDescription"
                  value={content.howToGenerate?.description || ''}
                  onChange={(e) => updateHowToGenerateField('description', e.target.value)}
                  placeholder="Our smut story generator creates personalized..."
                  rows={3}
                />
              </div>
              <div className="space-y-4">
                <Label>Steps</Label>
                {(content.howToGenerate?.steps || Array(3).fill({})).map((step, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`howToStep${index}Title`}>Step {index + 1} Title</Label>
                        <Input
                          id={`howToStep${index}Title`}
                          value={step.title || ''}
                          onChange={(e) => updateHowToGenerateStep(index, 'title', e.target.value)}
                          placeholder={`Step ${index + 1} title`}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`howToStep${index}Description`}>Step {index + 1} Description</Label>
                        <Textarea
                          id={`howToStep${index}Description`}
                          value={step.description || ''}
                          onChange={(e) => updateHowToGenerateStep(index, 'description', e.target.value)}
                          placeholder={`Step ${index + 1} description`}
                          rows={3}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              <div>
                <Label htmlFor="howToGenerateButtonText">Button Text</Label>
                <Input
                  id="howToGenerateButtonText"
                  value={content.howToGenerate?.buttonText || ''}
                  onChange={(e) => updateHowToGenerateField('buttonText', e.target.value)}
                  placeholder="Generate your own story"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Popular Smut AI Stories Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="popularStoriesTitle">Title</Label>
                <Input
                  id="popularStoriesTitle"
                  value={content.popularStories?.title || ''}
                  onChange={(e) => updatePopularStoriesField('title', e.target.value)}
                  placeholder="Popular Smut AI Stories"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Smut AI for Everyone Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="smutAITitle">Title</Label>
                <Input
                  id="smutAITitle"
                  value={content.smutAIForEveryone?.title || ''}
                  onChange={(e) => updateSmutAIForEveryoneField('title', e.target.value)}
                  placeholder="Smut AI for Everyone:"
                />
              </div>
              <div>
                <Label htmlFor="smutAISubtitle">Subtitle</Label>
                <Input
                  id="smutAISubtitle"
                  value={content.smutAIForEveryone?.subtitle || ''}
                  onChange={(e) => updateSmutAIForEveryoneField('subtitle', e.target.value)}
                  placeholder="Personal And Professional Use"
                />
              </div>
              <div>
                <Label htmlFor="personalUseTitle">Personal Use Title</Label>
                <Input
                  id="personalUseTitle"
                  value={content.smutAIForEveryone?.personalUseTitle || ''}
                  onChange={(e) => updateSmutAIForEveryoneField('personalUseTitle', e.target.value)}
                  placeholder="Personal Use:"
                />
              </div>
              <div className="space-y-4">
                <Label>Personal Use Features</Label>
                {(content.smutAIForEveryone?.personalUseFeatures || Array(3).fill({})).map((feature, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`personalFeature${index}Title`}>Feature {index + 1} Title</Label>
                        <Input
                          id={`personalFeature${index}Title`}
                          value={feature.title || ''}
                          onChange={(e) => updateSmutAIFeature('personalUseFeatures', index, 'title', e.target.value)}
                          placeholder={`Feature ${index + 1} title`}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`personalFeature${index}Description`}>Feature {index + 1} Description</Label>
                        <Textarea
                          id={`personalFeature${index}Description`}
                          value={feature.description || ''}
                          onChange={(e) => updateSmutAIFeature('personalUseFeatures', index, 'description', e.target.value)}
                          placeholder={`Feature ${index + 1} description`}
                          rows={3}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              <div>
                <Label htmlFor="professionalUseTitle">Professional Use Title</Label>
                <Input
                  id="professionalUseTitle"
                  value={content.smutAIForEveryone?.professionalUseTitle || ''}
                  onChange={(e) => updateSmutAIForEveryoneField('professionalUseTitle', e.target.value)}
                  placeholder="Professional Use:"
                />
              </div>
              <div className="space-y-4">
                <Label>Professional Use Features</Label>
                {(content.smutAIForEveryone?.professionalUseFeatures || Array(3).fill({})).map((feature, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`professionalFeature${index}Title`}>Feature {index + 1} Title</Label>
                        <Input
                          id={`professionalFeature${index}Title`}
                          value={feature.title || ''}
                          onChange={(e) => updateSmutAIFeature('professionalUseFeatures', index, 'title', e.target.value)}
                          placeholder={`Feature ${index + 1} title`}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`professionalFeature${index}Description`}>Feature {index + 1} Description</Label>
                        <Textarea
                          id={`professionalFeature${index}Description`}
                          value={feature.description || ''}
                          onChange={(e) => updateSmutAIFeature('professionalUseFeatures', index, 'description', e.target.value)}
                          placeholder={`Feature ${index + 1} description`}
                          rows={3}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Why Choose Us Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="whyChooseUsTitle">Title</Label>
                <Input
                  id="whyChooseUsTitle"
                  value={content.whyChooseUs?.title || ''}
                  onChange={(e) => updateWhyChooseUsField('title', e.target.value)}
                  placeholder="Why Choose Smut Story Finder?"
                />
              </div>
              <div>
                <Label htmlFor="whyChooseUsSubtitle">Subtitle</Label>
                <Textarea
                  id="whyChooseUsSubtitle"
                  value={content.whyChooseUs?.subtitle || ''}
                  onChange={(e) => updateWhyChooseUsField('subtitle', e.target.value)}
                  placeholder="Experience the best AI-powered smut story generation..."
                  rows={2}
                />
              </div>
              <div className="space-y-4">
                <Label>Features</Label>
                {(content.whyChooseUs?.features || Array(6).fill({})).map((feature, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`whyChooseFeature${index}Title`}>Feature {index + 1} Title</Label>
                        <Input
                          id={`whyChooseFeature${index}Title`}
                          value={feature.title || ''}
                          onChange={(e) => updateWhyChooseUsFeature(index, 'title', e.target.value)}
                          placeholder={`Feature ${index + 1} title`}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`whyChooseFeature${index}Description`}>Feature {index + 1} Description</Label>
                        <Textarea
                          id={`whyChooseFeature${index}Description`}
                          value={feature.description || ''}
                          onChange={(e) => updateWhyChooseUsFeature(index, 'description', e.target.value)}
                          placeholder={`Feature ${index + 1} description`}
                          rows={2}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stats Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <Label>Statistics</Label>
                {(content.stats?.stats || Array(4).fill({})).map((stat, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor={`stat${index}Value`}>Stat {index + 1} Value</Label>
                        <Input
                          id={`stat${index}Value`}
                          value={stat.value || ''}
                          onChange={(e) => updateStatsField(index, 'value', e.target.value)}
                          placeholder="100K+"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`stat${index}Label`}>Stat {index + 1} Label</Label>
                        <Input
                          id={`stat${index}Label`}
                          value={stat.label || ''}
                          onChange={(e) => updateStatsField(index, 'label', e.target.value)}
                          placeholder="Active Users"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

