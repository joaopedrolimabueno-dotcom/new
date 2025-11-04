/*
  # Add avatar_url field to profiles table

  1. Changes
    - Add `avatar_url` column to `profiles` table to store user profile photo URLs
    - Column is optional (nullable) to allow users without uploaded photos
    - Add index on avatar_url for faster queries when displaying user profiles

  2. Notes
    - Existing users will have NULL avatar_url by default
    - Profile photos will be stored in Supabase Storage and referenced by URL
    - No RLS changes needed as existing policies cover all profile columns
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN avatar_url text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_profiles_avatar_url ON profiles(avatar_url);
