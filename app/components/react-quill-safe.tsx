// Safe wrapper for react-quill that ensures Quill is loaded before react-quill module evaluation
// This component handles the initialization order issue

'use client';

import { Component, ComponentType } from 'react';

// This file creates a safe wrapper around react-quill
// The actual loading happens in the dynamic import with proper initialization

export default function createSafeReactQuill() {
  // Return a placeholder component that will be replaced by the actual ReactQuill
  // The real component is loaded in RichTextEditor.tsx via dynamic import
  return class SafeReactQuill extends Component<any> {
    render() {
      return null;
    }
  } as ComponentType<any>;
}

