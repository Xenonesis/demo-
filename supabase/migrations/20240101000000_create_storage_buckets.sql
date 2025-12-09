-- Storage Buckets and Policies Setup
-- Migration to create storage buckets and policies for avatars, quest images, and lore media

-- Create storage buckets if they don't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']),
  ('quest-images', 'quest-images', true, 10485760, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']),
  ('lore-media', 'lore-media', true, 52428800, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime', 'video/x-msvideo'])
ON CONFLICT (id) DO NOTHING;

-- AVATARS BUCKET POLICIES
-- Allow authenticated users to upload their own avatars
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to update their own avatars
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to delete their own avatars
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access to avatars
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- QUEST IMAGES BUCKET POLICIES
-- Allow authenticated users to upload quest images
CREATE POLICY "Users can upload quest images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'quest-images');

-- Allow quest creators to update their quest images
CREATE POLICY "Users can update own quest images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'quest-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow quest creators to delete their quest images
CREATE POLICY "Users can delete own quest images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'quest-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access to quest images
CREATE POLICY "Public can view quest images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'quest-images');

-- LORE MEDIA BUCKET POLICIES
-- Allow authenticated users to upload lore media
CREATE POLICY "Users can upload lore media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'lore-media');

-- Allow lore creators to update their lore media
CREATE POLICY "Users can update own lore media"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'lore-media' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow lore creators to delete their lore media
CREATE POLICY "Users can delete own lore media"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'lore-media' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access to lore media
CREATE POLICY "Public can view lore media"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'lore-media');
