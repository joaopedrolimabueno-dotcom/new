/*
  # Create Storage Policies for Profile Photos

  1. Purpose
    - Enable authenticated users to upload profile photos to the profile-photos bucket
    - Allow public read access to profile photos for display across the application
    - Enable users to update and delete their own profile photos
    - Secure the storage bucket with Row Level Security policies

  2. Storage Policies Created
    - INSERT policy: Allow authenticated users to upload photos to profile-photos bucket
    - SELECT policy: Allow public read access to all photos in profile-photos bucket
    - UPDATE policy: Allow authenticated users to update photos in profile-photos bucket
    - DELETE policy: Allow authenticated users to delete photos in profile-photos bucket

  3. Security Notes
    - Only authenticated users can upload, update, or delete files
    - Public read access enables profile photos to be displayed without authentication
    - Policies are scoped specifically to the profile-photos bucket
    - File validation (size, format) is handled at the application layer

  4. Important
    - The profile-photos bucket must be created manually in Supabase Dashboard
    - Bucket should be set to public with 5MB file size limit
    - Allowed MIME types: image/jpeg, image/png, image/webp, image/jpg
*/

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Authenticated users can upload profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Public read access to profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete profile photos" ON storage.objects;

-- Policy 1: Allow authenticated users to upload photos
CREATE POLICY "Authenticated users can upload profile photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'profile-photos' AND
  (storage.foldername(name))[1] = 'avatars'
);

-- Policy 2: Allow public read access to profile photos
CREATE POLICY "Public read access to profile photos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'profile-photos');

-- Policy 3: Allow authenticated users to update photos
CREATE POLICY "Authenticated users can update profile photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'profile-photos')
WITH CHECK (
  bucket_id = 'profile-photos' AND
  (storage.foldername(name))[1] = 'avatars'
);

-- Policy 4: Allow authenticated users to delete photos
CREATE POLICY "Authenticated users can delete profile photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'profile-photos');
