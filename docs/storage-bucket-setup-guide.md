# Storage Bucket Setup Guide

## Problem
You're experiencing a **400 Bad Request** error when uploading avatars:
```
POST https://cbnjkarlolfuiotpvqce.supabase.co/storage/v1/object/avatars/... 400 (Bad Request)
```

## Root Cause
The `avatars` storage bucket doesn't exist in your Supabase project, and storage policies are not configured.

## Solution

### Step 1: Create Storage Buckets via Supabase Dashboard

#### Option A: Using SQL Editor (Recommended)
1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/cbnjkarlolfuiotpvqce
2. Navigate to **SQL Editor** in the left sidebar
3. Copy and paste the entire contents of `supabase/storage_setup.sql`
4. Click **Run** to execute the script

#### Option B: Using Storage UI
1. Go to your Supabase Dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **New bucket**
4. Create these buckets:

   **Avatars Bucket:**
   - Name: `avatars`
   - Public: ✅ Yes
   - File size limit: 5 MB
   - Allowed MIME types: `image/jpeg, image/jpg, image/png, image/gif, image/webp`

   **Quest Images Bucket:**
   - Name: `quest-images`
   - Public: ✅ Yes
   - File size limit: 10 MB
   - Allowed MIME types: `image/jpeg, image/jpg, image/png, image/gif, image/webp`

   **Lore Media Bucket:**
   - Name: `lore-media`
   - Public: ✅ Yes
   - File size limit: 50 MB
   - Allowed MIME types: `image/jpeg, image/jpg, image/png, image/gif, image/webp, video/mp4, video/quicktime, video/x-msvideo`

### Step 2: Configure Storage Policies

After creating buckets, you need to set up Row Level Security (RLS) policies:

1. Go to **SQL Editor**
2. Run the policy creation commands from `supabase/storage_setup.sql`

Or manually configure policies for each bucket:

#### For `avatars` bucket:
- **INSERT**: Allow authenticated users to upload to their own folder
- **UPDATE**: Allow users to update their own avatars
- **DELETE**: Allow users to delete their own avatars
- **SELECT**: Allow public read access

#### For `quest-images` and `lore-media` buckets:
- **INSERT**: Allow authenticated users to upload
- **UPDATE/DELETE**: Allow users to manage their own files
- **SELECT**: Allow public read access

### Step 3: Verify the Setup

Run this test in SQL Editor:
```sql
-- Check if buckets exist
SELECT * FROM storage.buckets WHERE id IN ('avatars', 'quest-images', 'lore-media');

-- Check if policies exist
SELECT * FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects';
```

### Step 4: Test Avatar Upload

1. Run your app: `npm start`
2. Navigate to your profile
3. Tap the camera icon to upload an avatar
4. The upload should now work without errors

## Code Changes Made

### `app/(tabs)/profile/index.tsx`
- Added proper error handling for upload operations
- Changed file path structure to use user ID as folder: `{userId}/{userId}-{timestamp}.{ext}`
- This structure is required for RLS policies to work correctly
- Added error messages for better debugging
- Added query invalidation to refresh profile data after upload

### New File: `supabase/storage_setup.sql`
- Complete SQL script to set up all storage buckets and policies
- Can be run idempotently (safe to run multiple times)

## Troubleshooting

### Still Getting 400 Error?
1. **Check bucket exists**: Go to Storage in Supabase Dashboard
2. **Check policies**: Go to SQL Editor and verify policies exist
3. **Check authentication**: Ensure user is logged in (`user?.id` is not null)
4. **Check file format**: Ensure image is a supported format (jpg, png, gif, webp)
5. **Check console logs**: Look for more detailed error messages

### Getting 403 Forbidden?
- Policies are not configured correctly
- Re-run the policy creation SQL from `storage_setup.sql`

### Getting 413 Payload Too Large?
- Image file exceeds the bucket's file size limit
- Reduce image quality or compress before upload

### Images Upload but Don't Display?
- Check that bucket is set to **Public**
- Verify the `publicUrl` is correct
- Check CORS settings if accessing from web

## Additional Storage Buckets

The same storage buckets are used throughout the app:
- **avatars**: User profile pictures
- **quest-images**: Quest cover images and media
- **lore-media**: Lore log images and videos

All these locations need the buckets to be properly configured.

## Security Notes

- Files are organized by user ID folders for security
- RLS policies ensure users can only modify their own files
- Public read access allows anyone to view uploaded content
- File size limits prevent abuse
- MIME type restrictions ensure only valid media files are uploaded

## Next Steps

After fixing storage:
1. Test avatar upload
2. Test quest image upload in quest creation
3. Test lore log media upload
4. Verify all uploaded files are accessible

---

**Need Help?**
- Check Supabase Storage Documentation: https://supabase.com/docs/guides/storage
- Review Supabase RLS Policies: https://supabase.com/docs/guides/auth/row-level-security
