# 📸 Blog Image Upload Setup Guide

## Supabase Storage Bucket Setup

Blog post creation में cover image और feature image upload करने के लिए Supabase Storage bucket create करना होगा।

---

## ✅ Step 1: Supabase Storage Bucket Create करें

### Option A: Supabase Dashboard से

1. **Supabase Dashboard** खोलें
   - [supabase.com/dashboard](https://supabase.com/dashboard)
   - अपना project select करें

2. **Storage** section खोलें
   - Left sidebar में "Storage" click करें

3. **New Bucket** create करें
   - "New bucket" button click करें
   - **Bucket name**: `blog-images`
   - **Public bucket**: ✅ Enable करें (check the box)
   - "Create bucket" click करें

4. **Bucket Settings** configure करें
   - Bucket click करें
   - Settings tab में:
     - **Public**: ✅ Enabled
     - **File size limit**: 5MB (recommended)
     - **Allowed MIME types**: `image/*` (optional)

### Option B: SQL से (Alternative)

Supabase SQL Editor में यह run करें:

```sql
-- Create blog-images storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-images', 'blog-images', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for public read access
CREATE POLICY "Public blog images are viewable by everyone"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog-images');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload blog images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'blog-images' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update blog images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'blog-images' 
  AND auth.role() = 'authenticated'
);

-- Allow authenticated users to delete their uploads
CREATE POLICY "Authenticated users can delete blog images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'blog-images' 
  AND auth.role() = 'authenticated'
);
```

---

## ✅ Step 2: Database Schema Update (अगर feature_image field नहीं है)

Supabase SQL Editor में यह run करें:

```sql
-- Add feature_image column if it doesn't exist
ALTER TABLE blog_posts 
ADD COLUMN IF NOT EXISTS feature_image TEXT;

-- Add index for better performance (optional)
CREATE INDEX IF NOT EXISTS idx_blog_posts_cover_image 
ON blog_posts(cover_image) 
WHERE cover_image IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_blog_posts_feature_image 
ON blog_posts(feature_image) 
WHERE feature_image IS NOT NULL;
```

---

## ✅ Step 3: Test Image Upload

1. Admin panel में जाएं: `/admin/blog`
2. "New Post" button click करें
3. Cover Image या Feature Image upload करें
4. Image preview दिखना चाहिए
5. Post save करें
6. Image successfully upload होना चाहिए

---

## 🔧 Troubleshooting

### Error: "Bucket not found"

**Solution:**
- Step 1 को follow करें
- Bucket name exactly `blog-images` होना चाहिए
- Bucket public होना चाहिए

### Error: "Permission denied"

**Solution:**
- Storage policies check करें
- Bucket public access enabled होना चाहिए
- SQL policies (Option B) run करें

### Error: "File size too large"

**Solution:**
- Image size 5MB से कम होना चाहिए
- Image compress करें या resize करें

### Images नहीं दिख रहे

**Solution:**
- Bucket public access check करें
- Image URL verify करें
- Browser console में errors check करें

---

## 📝 Quick Checklist

- [ ] Supabase Storage bucket `blog-images` created
- [ ] Bucket public access enabled
- [ ] Storage policies configured
- [ ] Database `feature_image` column added (if needed)
- [ ] Test image upload working
- [ ] Images displaying correctly

---

## 🎉 Success!

अगर सब कुछ working है, तो:
- ✅ Rich text editor (WordPress-style) working
- ✅ Cover image upload working
- ✅ Feature image upload working
- ✅ Image preview showing
- ✅ Images saving to Supabase Storage

---

## 💡 Tips

1. **Image Optimization**: Images को upload से पहले compress करें
2. **Recommended Sizes**:
   - Cover Image: 1200x630px (for social sharing)
   - Feature Image: 600x400px (for listings)
3. **File Formats**: JPG, PNG, WebP supported
4. **Storage Limit**: Free tier में 1GB storage मिलता है

---

**Need Help?**
- Check Supabase Storage documentation
- Verify bucket permissions
- Check browser console for errors

