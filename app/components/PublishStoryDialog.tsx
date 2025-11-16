'use client';

import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, FileImage } from 'lucide-react';

interface PublishStoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  storyTitle?: string;
  onPublish: (data: { title: string; coverImage?: File }) => void;
}

const PublishStoryDialog: React.FC<PublishStoryDialogProps> = ({
  isOpen,
  onClose,
  storyTitle = "In the pulsating heart of...",
  onPublish
}) => {
  const [title, setTitle] = useState(storyTitle);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, etc.)');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB. Please choose a smaller image.');
      return;
    }
    
    setCoverImage(file);
    // Create image preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handlePublish = () => {
    onPublish({
      title,
      coverImage: coverImage || undefined
    });
    // Clean up preview URL
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center">
            Publish Your Story
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Story Title */}
          <div className="space-y-2">
            <Label htmlFor="story-title" className="text-sm font-medium">
              Story Title
            </Label>
            <Input
              id="story-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full"
              placeholder="Enter your story title..."
            />
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Cover Image
            </Label>
            <p className="text-sm text-muted-foreground">
              Choose a cover image for your story (optional)
            </p>
            <p className="text-xs text-muted-foreground">
              Recommended: 1200x630px or 16:9 aspect ratio. Max size: 5MB. Formats: JPG, PNG, WebP
            </p>
            
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragOver
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/25 hover:border-muted-foreground/50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {coverImage && imagePreview ? (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Cover preview"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setCoverImage(null);
                        setImagePreview(null);
                        if (imagePreview) {
                          URL.revokeObjectURL(imagePreview);
                        }
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{coverImage.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(coverImage.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">
                      Choose a file or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Image (4MB)
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="mx-auto"
                  >
                    Choose File
                  </Button>
                </div>
              )}
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Publish Button */}
        <Button
          onClick={handlePublish}
          className="w-full bg-green-500 hover:bg-green-600 text-white py-3 text-base font-medium"
          disabled={!title.trim()}
        >
          Publish Story
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default PublishStoryDialog;
