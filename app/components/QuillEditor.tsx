// Simple Quill editor without react-quill wrapper
// This avoids the react-quill compatibility issues with Next.js 16

'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

// Import Quill CSS at the top level to ensure styles are available
// @ts-ignore - CSS file doesn't have TypeScript declarations
import 'quill/dist/quill.snow.css';

interface QuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

// Main component that uses Quill directly
function QuillEditorComponent({ value, onChange, placeholder, className }: QuillEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<any>(null);
  const isUpdatingRef = useRef(false);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    // Prevent double initialization
    if (!editorRef.current || quillRef.current || isInitializedRef.current) return;
    
    // Check if Quill is already initialized on this element or its parent
    if (editorRef.current.classList.contains('ql-container') || 
        editorRef.current.parentElement?.querySelector('.ql-toolbar') ||
        editorRef.current.getAttribute('data-quill-initialized') === 'true') {
      return;
    }

    // Dynamically load Quill
    const loadQuill = async () => {
      try {
        // Check again after async operation
        if (!editorRef.current || quillRef.current || isInitializedRef.current) return;
        
        // Check again if Quill is already initialized
        if (editorRef.current.classList.contains('ql-container') || 
            editorRef.current.parentElement?.querySelector('.ql-toolbar') ||
            editorRef.current.getAttribute('data-quill-initialized') === 'true') {
          return;
        }

        // Load Quill (CSS already imported at top level)
        const QuillModule = await import('quill');
        const Quill = (QuillModule as any).default || QuillModule;

        // Final check before initialization
        if (!editorRef.current || quillRef.current || isInitializedRef.current) return;
        
        // Final check if Quill is already initialized
        if (editorRef.current.classList.contains('ql-container') || 
            editorRef.current.parentElement?.querySelector('.ql-toolbar') ||
            editorRef.current.getAttribute('data-quill-initialized') === 'true') {
          return;
        }

        // Mark as initialized before creating Quill instance
        editorRef.current.setAttribute('data-quill-initialized', 'true');

        // Clear any existing content in the div
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }

        // Initialize Quill
        const quill = new Quill(editorRef.current!, {
          theme: 'snow',
          placeholder: placeholder || 'Write your content here...',
          modules: {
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
          },
          formats: [
            'header', 'font', 'size',
            'bold', 'italic', 'underline', 'strike', 'blockquote',
            'list', 'indent',
            'script', 'direction',
            'color', 'background',
            'align',
            'link', 'image', 'video'
          ]
        });

        quillRef.current = quill;
        isInitializedRef.current = true;

        // Set initial value using Quill's method to preserve formatting
        // Always set the value, even if empty, to ensure proper initialization
        try {
          if (value) {
            // Use Quill's clipboard to parse HTML and maintain formatting
            const delta = quill.clipboard.convert({ html: value });
            quill.setContents(delta, 'silent');
          } else {
            // Set empty content to ensure editor is properly initialized
            quill.setContents([{ insert: '\n' }], 'silent');
          }
        } catch (e) {
          // Fallback to innerHTML if conversion fails
          if (value) {
            quill.root.innerHTML = value;
          }
        }

        // Handle text changes
        quill.on('text-change', () => {
          if (!isUpdatingRef.current) {
            const content = quill.root.innerHTML;
            onChange(content);
          }
        });
      } catch (error) {
        console.error('Failed to load Quill:', error);
        isInitializedRef.current = false;
      }
    };

    loadQuill();

    return () => {
      // Properly destroy Quill instance
      if (quillRef.current) {
        try {
          // Get the editor element
          const editorElement = quillRef.current.root;
          if (editorElement && editorElement.parentNode) {
            // Remove Quill's added elements
            const toolbar = editorElement.previousElementSibling;
            if (toolbar && toolbar.classList.contains('ql-toolbar')) {
              toolbar.remove();
            }
            // Clear the editor content
            editorElement.innerHTML = '';
          }
          // Remove data attribute
          if (editorRef.current) {
            editorRef.current.removeAttribute('data-quill-initialized');
          }
        } catch (e) {
          console.warn('Error cleaning up Quill:', e);
        }
        quillRef.current = null;
      }
      isInitializedRef.current = false;
      if (editorRef.current) {
        editorRef.current.removeAttribute('data-quill-initialized');
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update content when value prop changes (but not from user input)
  useEffect(() => {
    // Wait for Quill to be initialized
    if (!quillRef.current || !isInitializedRef.current) {
      return;
    }

    // Get current content from Quill
    const currentContent = quillRef.current.root.innerHTML;
    
    // Only update if value has actually changed
    // Compare normalized HTML (remove empty tags and whitespace differences)
    const normalizeHTML = (html: string) => {
      if (!html) return '';
      return html.replace(/\s+/g, ' ').trim();
    };
    
    const normalizedCurrent = normalizeHTML(currentContent);
    const normalizedValue = normalizeHTML(value || '');
    
    // Update if content is different
    if (normalizedCurrent !== normalizedValue) {
      isUpdatingRef.current = true;
      const selection = quillRef.current.getSelection();
      
      try {
        if (value && value.trim()) {
          // Use Quill's clipboard to parse HTML and maintain formatting
          const delta = quillRef.current.clipboard.convert({ html: value });
          quillRef.current.setContents(delta, 'silent');
        } else {
          // Set empty content - use a single newline to maintain editor structure
          quillRef.current.setContents([{ insert: '\n' }], 'silent');
        }
      } catch (e) {
        console.warn('Error updating Quill content:', e);
        // Fallback to innerHTML if conversion fails
        if (value) {
          quillRef.current.root.innerHTML = value;
        } else {
          quillRef.current.root.innerHTML = '<p><br></p>';
        }
      }
      
      // Restore selection if it existed and we're not clearing content
      if (selection && value) {
        // Small delay to ensure content is set before restoring selection
        setTimeout(() => {
          if (quillRef.current) {
            try {
              quillRef.current.setSelection(selection);
            } catch (e) {
              // Selection might be invalid after content change, ignore
            }
          }
        }, 0);
      }
      
      isUpdatingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className={className}>
      <div 
        ref={editorRef} 
        style={{ minHeight: '400px' }}
        key="quill-editor-container"
      />
    </div>
  );
}

export default QuillEditorComponent;

