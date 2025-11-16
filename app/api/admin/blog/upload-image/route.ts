import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';

// Route segment config - ensure this route is handled correctly
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Ensure this route is not statically generated
export const maxDuration = 60; // 60 seconds for file uploads

// Create admin client with service role key for storage operations
const getAdminSupabase = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (supabaseServiceKey && supabaseUrl) {
    return createClient<Database>(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }
  
  // Fallback to regular client if service key not available
  return supabase;
};

export async function POST(request: NextRequest) {
  // Set response headers to ensure JSON response
  const headers = {
    'Content-Type': 'application/json',
  };

  try {
    console.log('Image upload endpoint called');
    console.log('Request URL:', request.url);
    console.log('Request method:', request.method);
    
    // Use admin client for storage operations (bypasses RLS)
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      console.error('Admin Supabase client not available');
      return NextResponse.json(
        { 
          error: 'Database not available',
          message: 'Supabase client could not be initialized. Please check environment variables.'
        },
        { status: 500, headers }
      );
    }

    console.log('Admin Supabase client created');

    // Read formData directly from request
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch (formDataError: any) {
      console.error('Error reading formData:', formDataError);
      return NextResponse.json(
        { 
          error: 'Invalid request format',
          message: 'Failed to read form data from request',
          details: formDataError?.message || 'Unknown error'
        },
        { status: 400, headers }
      );
    }
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;

    console.log('FormData received:', { 
      hasFile: !!file, 
      fileName: file?.name, 
      fileSize: file?.size, 
      fileType: file?.type,
      type 
    });

    if (!file) {
      console.error('No file provided in request');
      return NextResponse.json(
        { error: 'No file provided', message: 'Please select an image file to upload' },
        { status: 400, headers }
      );
    }

    // Validate file type
    if (!file.type || !file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image', message: `Invalid file type: ${file.type || 'unknown'}` },
        { status: 400, headers }
      );
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB', message: `File size is ${(file.size / 1024 / 1024).toFixed(2)}MB` },
        { status: 400, headers }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExt = file.name.split('.').pop();
    const fileName = `${type}-${timestamp}-${randomString}.${fileExt}`;
    const filePath = fileName;

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Supabase Storage using admin client (bypasses RLS)
    // Note: Bucket name should be 'blog_images' or 'blog-images' depending on your Supabase setup
    const bucketName = 'blog_images'; // Change to 'blog-images' if your bucket uses hyphen
    
    console.log('Attempting to upload to bucket:', bucketName);
    console.log('File path:', filePath);
    console.log('File size:', buffer.length, 'bytes');
    console.log('Content type:', file.type);
    
    const { data, error } = await (adminSupabase as any).storage
      .from(bucketName)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false
      });
    
    console.log('Upload result:', { hasData: !!data, hasError: !!error });

    if (error) {
      console.error('Supabase storage error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      
      // Handle specific Supabase storage errors
      if (error.message?.includes('Bucket not found') || error.message?.includes('bucket')) {
        return NextResponse.json(
          { 
            error: 'Storage bucket not found',
            message: 'Please create a "blog_images" or "blog-images" bucket in Supabase Storage',
            details: error.message,
            hint: 'Go to Supabase Dashboard > Storage > Create Bucket > Name: blog_images (or blog-images)'
          },
          { status: 500, headers }
        );
      }

      if (error.message?.includes('permission') || error.message?.includes('policy')) {
        return NextResponse.json(
          { 
            error: 'Storage permission denied',
            message: 'Please check Supabase Storage policies for blog_images bucket',
            details: error.message,
            hint: 'Go to Supabase Dashboard > Storage > blog_images > Policies'
          },
          { status: 500, headers }
        );
      }

      if (error.message?.includes('JWT') || error.message?.includes('token') || error.message?.includes('auth')) {
        return NextResponse.json(
          { 
            error: 'Authentication error',
            message: 'Please check Supabase authentication configuration',
            details: error.message
          },
          { status: 401, headers }
        );
      }

      return NextResponse.json(
        { 
          error: 'Failed to upload image to storage',
          message: error.message || 'Unknown storage error',
          details: error.message,
          errorCode: error.statusCode || error.code
        },
        { status: 500, headers }
      );
    }

    // Get public URL
    console.log('Upload successful, getting public URL for:', filePath);
    const { data: urlData } = (adminSupabase as any).storage
      .from(bucketName)
      .getPublicUrl(filePath);

    console.log('Public URL generated:', urlData?.publicUrl);

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      path: filePath
    }, { headers });

  } catch (error: any) {
    console.error('Image upload error:', error);
    console.error('Error stack:', error?.stack);
    console.error('Error name:', error?.name);
    console.error('Error message:', error?.message);
    
    const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
    const errorDetails = {
      error: 'Failed to upload image',
      message: errorMessage,
      type: error?.name || 'Error',
      stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    };
    
    // Always return JSON, never HTML
    return NextResponse.json(
      errorDetails,
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
  }
}

