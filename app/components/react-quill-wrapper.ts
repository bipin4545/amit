// Wrapper to ensure Quill is loaded before react-quill
// This file ensures proper initialization order

// CRITICAL: Import preload script FIRST to ensure Quill is available
// This must be imported before react-quill module evaluation
import './quill-preload';

let QuillLoaded = false;
let QuillInstance: any = null;

export async function loadReactQuill() {
  if (typeof window === 'undefined') {
    return null;
  }

  // Step 1: Load Quill first using require() for synchronous loading
  // This ensures Quill is in module cache before react-quill loads
  if (!QuillLoaded) {
    let Quill: any;
    
    // First check if Quill is already available from preload
    if (typeof window !== 'undefined' && (window as any).Quill) {
      Quill = (window as any).Quill;
      QuillInstance = Quill;
      console.log('Using preloaded Quill instance');
    } else {
      try {
        // CRITICAL: Use require to ensure Quill loads synchronously
        // This puts Quill in the module cache that react-quill will access
        Quill = require('quill');
        Quill = Quill.default || Quill;
        
        if (!Quill || typeof Quill !== 'function') {
          throw new Error('Quill failed to load');
        }

        // Store Quill instance globally
        QuillInstance = Quill;

        // Make Quill globally available on window
        if (typeof window !== 'undefined') {
          (window as any).Quill = Quill;
        }
        
        // CRITICAL: Also make it available in module cache
        // This ensures react-quill's require('quill') will find it
        if (typeof require !== 'undefined' && require.cache) {
          // Force Quill to be in require cache
          try {
            const quillPath = require.resolve('quill');
            if (!require.cache[quillPath]) {
              // Quill is not in cache, force it
              require('quill');
            }
          } catch (e) {
            // Ignore cache errors
          }
        }
      } catch (requireError) {
        // If require fails, try import as fallback
        console.warn('require() failed, trying import:', requireError);
        const QuillModule = await import('quill');
        Quill = (QuillModule as any).default || QuillModule;
        
        if (!Quill || typeof Quill !== 'function') {
          throw new Error('Quill failed to load');
        }
        
        QuillInstance = Quill;
        
        if (typeof window !== 'undefined') {
          (window as any).Quill = Quill;
        }
      }
    }

    // Initialize Parchment by creating an instance
    if (typeof document !== 'undefined') {
      try {
        const tempDiv = document.createElement('div');
        tempDiv.style.display = 'none';
        tempDiv.style.position = 'absolute';
        tempDiv.style.visibility = 'hidden';
        tempDiv.style.width = '1px';
        tempDiv.style.height = '1px';
        tempDiv.style.top = '-9999px';
        document.body.appendChild(tempDiv);
        
        const tempQuill = new Quill(tempDiv, { 
          theme: 'snow',
          modules: { toolbar: false }
        });
        
        // CRITICAL: Verify Parchment.Attributor is fully accessible
        // react-quill needs Parchment.Attributor.string to exist
        const Parchment = Quill.import('parchment');
        if (!Parchment) {
          throw new Error('Parchment failed to load');
        }
        
        if (!Parchment.Attributor) {
          throw new Error('Parchment.Attributor is not available');
        }
        
        const Attributor = Parchment.Attributor;
        if (typeof Attributor !== 'function') {
          throw new Error('Parchment.Attributor is not a constructor');
        }
        
        // CRITICAL: Access the 'string' property that react-quill needs
        // This must exist before react-quill module is evaluated
        // The 'string' property is a static property on Attributor class
        try {
          // Access string property directly - it should be a static property
          const stringProp = (Attributor as any).string;
          
          // If string doesn't exist, it means Attributor class isn't fully evaluated
          // We need to ensure the class is fully loaded
          if (!stringProp) {
            // Try to access the class prototype to force evaluation
            const proto = Attributor.prototype;
            if (proto) {
              // Access prototype to ensure class is evaluated
              Object.getOwnPropertyNames(proto);
            }
            
            // Also try creating an instance to force full class evaluation
            try {
              const testInstance = new Attributor('test', 'test', {});
              // Access instance properties
              if (testInstance && typeof testInstance.value === 'function') {
                // Instance is valid
              }
            } catch (instanceError) {
              // Expected - we just need to trigger evaluation
            }
            
            // Check again if string property exists now
            if (!(Attributor as any).string) {
              console.warn('Attributor.string property still not accessible');
            }
          }
        } catch (e) {
          console.warn('Attributor evaluation warning:', e);
        }
        
        if (tempQuill && typeof tempQuill.destroy === 'function') {
          tempQuill.destroy();
        }
        document.body.removeChild(tempDiv);
      } catch (e) {
        console.warn('Quill init warning:', e);
      }
    }

    QuillLoaded = true;
    
    // Wait longer to ensure module evaluation is complete
    // This is critical - we need Quill fully in memory before react-quill loads
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  // Step 2: Now load react-quill
  // At this point, Quill should be fully loaded and in module cache
  try {
    // CRITICAL: Ensure QuillInstance is available before react-quill loads
    if (!QuillInstance) {
      throw new Error('Quill instance is not available');
    }
    
    // Make absolutely sure Quill is available globally
    if (typeof window !== 'undefined') {
      (window as any).Quill = QuillInstance;
    }
    
    // Final verification - check Parchment is accessible
    try {
      const Parchment = QuillInstance.import('parchment');
      if (!Parchment || !Parchment.Attributor) {
        throw new Error('Parchment.Attributor is not accessible');
      }
      
      // Verify Attributor.string exists (this is what react-quill needs)
      const Attributor = Parchment.Attributor;
      if (typeof Attributor === 'function') {
        // Check if string property exists
        if (!(Attributor as any).string) {
          console.warn('Warning: Attributor.string may not be accessible to react-quill');
        }
      }
    } catch (parchmentCheck) {
      console.warn('Parchment verification warning:', parchmentCheck);
    }
    
    // CRITICAL: Force Quill to be fully evaluated before react-quill loads
    // We need to ensure Parchment.Attributor.string is accessible
    // The issue is that react-quill's module code runs when imported,
    // and it tries to access Quill.import('parchment').Attributor.string
    // We need to ensure this is available BEFORE react-quill module evaluates
    
    // Create a temporary Quill instance to force full initialization
    if (typeof document !== 'undefined' && QuillInstance) {
      try {
        const verifyDiv = document.createElement('div');
        verifyDiv.style.display = 'none';
        verifyDiv.style.position = 'absolute';
        verifyDiv.style.visibility = 'hidden';
        document.body.appendChild(verifyDiv);
        
        const verifyQuill = new QuillInstance(verifyDiv, {
          theme: 'snow',
          modules: { toolbar: false }
        });
        
        // Force Parchment evaluation
        const Parchment = QuillInstance.import('parchment');
        if (Parchment && Parchment.Attributor) {
          // Access Attributor.string to ensure it's evaluated
          const Attributor = Parchment.Attributor;
          if (typeof Attributor === 'function') {
            // Force evaluation by accessing all properties
            try {
              const testAttr = new Attributor('test', 'test', {});
              // Access string property
              const stringValue = (Attributor as any).string;
              if (!stringValue) {
                console.warn('Attributor.string is not accessible');
              }
            } catch (e) {
              // Expected
            }
          }
        }
        
        if (verifyQuill && typeof verifyQuill.destroy === 'function') {
          verifyQuill.destroy();
        }
        document.body.removeChild(verifyDiv);
      } catch (e) {
        console.warn('Final Quill verification warning:', e);
      }
    }
    
    // Wait longer to ensure module evaluation is complete
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // CRITICAL: Ensure Quill is in require cache before react-quill loads
    if (typeof require !== 'undefined' && require.cache && QuillInstance) {
      try {
        const quillPath = require.resolve('quill');
        // Force Quill to be in cache
        if (!require.cache[quillPath]) {
          require('quill');
        }
      } catch (e) {
        // Ignore
      }
    }
    
    // Now import react-quill
    // At this point, Quill should be fully loaded and Parchment initialized
    console.log('About to import react-quill module...');
    console.log('QuillInstance available:', !!QuillInstance);
    console.log('Window.Quill available:', !!(typeof window !== 'undefined' && (window as any).Quill));
    
    try {
      const reactQuillModule = await import('react-quill');
      console.log('react-quill module imported successfully');
      console.log('Module keys:', Object.keys(reactQuillModule));
      
      const ReactQuillComponent = (reactQuillModule as any).default || reactQuillModule;
      
      if (!ReactQuillComponent) {
        console.error('ReactQuillComponent is null/undefined');
        throw new Error('ReactQuill component not found');
      }
      
      console.log('ReactQuillComponent type:', typeof ReactQuillComponent);
      console.log('ReactQuillComponent loaded successfully');
      
      return ReactQuillComponent;
    } catch (importError: any) {
      console.error('Error importing react-quill module:', importError);
      console.error('Error stack:', importError?.stack);
      throw importError;
    }
  } catch (error: any) {
    console.error('Failed to load react-quill:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    // Provide detailed error information
    if (error?.message?.includes('string') || error?.stack?.includes('string')) {
      console.error('Parchment.Attributor.string error detected.');
      console.error('QuillInstance available:', !!QuillInstance);
      console.error('Window.Quill available:', !!(typeof window !== 'undefined' && (window as any).Quill));
      
      // Try to get more info about Quill
      if (QuillInstance) {
        try {
          const Parchment = QuillInstance.import('parchment');
          console.error('Parchment available:', !!Parchment);
          if (Parchment) {
            console.error('Parchment.Attributor available:', !!Parchment.Attributor);
            if (Parchment.Attributor) {
              console.error('Attributor.string available:', !!(Parchment.Attributor as any).string);
            }
          }
        } catch (e) {
          console.error('Could not check Parchment:', e);
        }
      }
    }
    
    throw error;
  }
}

