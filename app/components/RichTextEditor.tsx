'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, useMemo } from 'react';

// CRITICAL: Preload Quill before any dynamic imports
// This ensures Quill is available when react-quill module evaluates
import './quill-preload';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

// Dynamic import with proper initialization order
const ReactQuill = dynamic(
  async () => {
    if (typeof window === 'undefined') {
      return { default: () => null };
    }

    try {
      // Step 1: Load CSS first
      try {
        // @ts-ignore - CSS import
        await import('react-quill/dist/quill.snow.css');
      } catch (e) {
        console.warn('Failed to load Quill CSS:', e);
      }

      // Step 2: Use wrapper to ensure Quill is loaded before react-quill
      console.log('Loading react-quill wrapper...');
      const { loadReactQuill } = await import('./react-quill-wrapper');
      console.log('Wrapper loaded, initializing Quill...');
      
      const ReactQuillComponent = await loadReactQuill();
      
      if (!ReactQuillComponent) {
        throw new Error('ReactQuill component not found');
      }

      console.log('ReactQuill component loaded successfully');
      return { default: ReactQuillComponent };
    } catch (error: any) {
      console.error('Error loading ReactQuill:', error);
      // Return error component instead of throwing
      return { 
        default: ({ value, onChange, placeholder, ...props }: any) => (
          <div className="h-[400px] border-2 border-red-300 rounded-lg p-4 bg-red-50 flex flex-col items-center justify-center">
            <p className="text-red-600 font-semibold mb-2">Editor Failed to Load</p>
            <p className="text-sm text-red-500 mb-4">{error?.message || 'Unknown error'}</p>
            <textarea
              className="w-full h-full border rounded p-2"
              value={value || ''}
              onChange={(e) => onChange?.(e.target.value)}
              placeholder={placeholder || 'Write your content here...'}
              {...props}
            />
          </div>
        )
      };
    }
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-[400px] border rounded-lg p-4 bg-gray-50 flex items-center justify-center animate-pulse">
        <div className="text-center">
          <p className="text-gray-600">Loading editor...</p>
          <p className="text-xs text-gray-400 mt-2">Please wait</p>
        </div>
      </div>
    ),
  }
);

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write your content here...',
  className = ''
}: RichTextEditorProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'font': [] }],
      [{ 'size': [] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }, { 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'direction': 'rtl' }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      ['link', 'image', 'video'],
      ['clean']
    ],
    clipboard: {
      matchVisual: false,
    }
  }), []);

  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'indent',
    'script', 'direction',
    'color', 'background',
    'align',
    'link', 'image', 'video'
  ];

  const [loadError, setLoadError] = useState<string | null>(null);

  if (!mounted) {
    return (
      <div className={`rich-text-editor ${className}`}>
        <div className="h-[400px] border rounded-lg p-4 bg-gray-50 flex items-center justify-center animate-pulse">
          <div className="text-center">
            <p className="text-gray-600">Loading editor...</p>
            <p className="text-xs text-gray-400 mt-2">Initializing</p>
          </div>
        </div>
      </div>
    );
  }

  const QuillComponent = ReactQuill as any;

  // Fallback textarea if editor fails
  if (loadError) {
    return (
      <div className={`rich-text-editor ${className}`}>
        <div className="h-[400px] border-2 border-yellow-300 rounded-lg p-4 bg-yellow-50 flex flex-col">
          <p className="text-yellow-700 font-semibold mb-2">⚠️ Editor unavailable - Using textarea</p>
          <textarea
            className="w-full flex-1 border rounded p-2 resize-none"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || 'Write your content here...'}
          />
        </div>
      </div>
    );
  }

  try {
    return (
      <div className={`rich-text-editor ${className}`}>
        <QuillComponent
          theme="snow"
          value={value || ''}
          onChange={onChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
          style={{ minHeight: '400px' }}
        />
      </div>
    );
  } catch (error: any) {
    console.error('Error rendering QuillComponent:', error);
    setLoadError(error?.message || 'Editor rendering failed');
    return (
      <div className={`rich-text-editor ${className}`}>
        <div className="h-[400px] border-2 border-red-300 rounded-lg p-4 bg-red-50 flex flex-col">
          <p className="text-red-600 font-semibold mb-2">❌ Editor Error</p>
          <p className="text-sm text-red-500 mb-4">{error?.message || 'Unknown error'}</p>
          <textarea
            className="w-full flex-1 border rounded p-2 resize-none"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || 'Write your content here...'}
          />
        </div>
      </div>
    );
  }
}
