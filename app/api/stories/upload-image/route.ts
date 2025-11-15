import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create admin client with service role key for storage operations
const getAdminSupabase = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (supabaseServiceKey && supabaseUrl) {
    return createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }
  
  return null;
};

export async function POST(request: NextRequest) {
  try {
    // Use admin client for storage operations (bypasses RLS)
    const adminSupabase = getAdminSupabase();
    
    if (!adminSupabase) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      );
    }

    // Read formData directly from request
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      );
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExt = file.name.split('.').pop();
    const fileName = `story-cover-${timestamp}-${randomString}.${fileExt}`;
    const filePath = fileName;

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Supabase Storage
    // Use 'story_images' bucket (or 'story-images' if using hyphen)
    const bucketName = 'story_images';
    const { data, error } = await (adminSupabase as any).storage
      .from(bucketName)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false
      });

    if (error) {
      console.error('Supabase storage error:', error);
      
      // Handle specific errors
      if (error.message?.includes('Bucket not found') || error.message?.includes('bucket')) {
        return NextResponse.json(
          { 
            error: 'Storage bucket not found',
            message: 'Please create a "story_images" bucket in Supabase Storage',
            hint: 'Go to Supabase Dashboard > Storage > Create Bucket > Name: story_images'
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { 
          error: 'Failed to upload image',
          message: error.message || 'Unknown storage error'
        },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: urlData } = (adminSupabase as any).storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      path: filePath
    });

  } catch (error: any) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image', details: error?.message },
      { status: 500 }
    );
  }
}

