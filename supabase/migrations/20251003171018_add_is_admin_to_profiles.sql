/*
  # Add Admin Role to Profiles Table

  1. Schema Changes
    - Add `is_admin` column to `profiles` table
      - Type: boolean
      - Default: false
      - Not null constraint
    - Create index on `is_admin` for performance

  2. Data Migration
    - All existing users will have `is_admin = false` by default
    - Include example SQL to promote a user to admin

  3. Row Level Security Updates
    - Update existing policies to allow admin access
    - Users can view only their own profile
    - Admins can view all profiles
    - Admins can update any profile
    - Admins can manage all obras and gastos

  4. Examples
    - SQL to update specific user to admin status
    - SQL to check admin users
*/

-- ============================================
-- 1. Add is_admin column to profiles table
-- ============================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'profiles'
    AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN is_admin boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- Create index for better performance when filtering by admin role
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin ON public.profiles(is_admin);

-- ============================================
-- 2. Row Level Security Policies for Profiles
-- ============================================

-- Drop existing policies if they exist to recreate them
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Policy: Users can view their own profile OR admins can view all profiles
CREATE POLICY "Users can view own profile or admins view all"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can update their own profile OR admins can update any profile
CREATE POLICY "Users can update own profile or admins update any"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  )
  WITH CHECK (
    auth.uid() = id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- ============================================
-- 3. Update RLS Policies for Obras Table
-- ============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own obras" ON public.obras;
DROP POLICY IF EXISTS "Users can insert own obras" ON public.obras;
DROP POLICY IF EXISTS "Users can update own obras" ON public.obras;
DROP POLICY IF EXISTS "Users can delete own obras" ON public.obras;

-- Policy: Users can view their own obras OR admins can view all obras
CREATE POLICY "Users can view own obras or admins view all"
  ON public.obras
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can insert their own obras OR admins can insert any obra
CREATE POLICY "Users can insert own obras or admins insert any"
  ON public.obras
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can update their own obras OR admins can update any obra
CREATE POLICY "Users can update own obras or admins update any"
  ON public.obras
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  )
  WITH CHECK (
    auth.uid() = user_id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can delete their own obras OR admins can delete any obra
CREATE POLICY "Users can delete own obras or admins delete any"
  ON public.obras
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- ============================================
-- 4. Update RLS Policies for Gastos Obra Table
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view gastos from own obras" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can insert gastos to own obras" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can update gastos from own obras" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can delete gastos from own obras" ON public.gastos_obra;

-- Policy: Users can view gastos from their own obras OR admins can view all gastos
CREATE POLICY "Users can view gastos from own obras or admins view all"
  ON public.gastos_obra
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can insert gastos to their own obras OR admins can insert to any obra
CREATE POLICY "Users can insert gastos to own obras or admins insert any"
  ON public.gastos_obra
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can update gastos from their own obras OR admins can update any gasto
CREATE POLICY "Users can update gastos from own obras or admins update any"
  ON public.gastos_obra
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- Policy: Users can delete gastos from their own obras OR admins can delete any gasto
CREATE POLICY "Users can delete gastos from own obras or admins delete any"
  ON public.gastos_obra
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
    OR
    (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  );

-- ============================================
-- 5. Example Queries
-- ============================================

-- Example: Update a specific user to admin (replace 'user-email@example.com' with actual email)
-- UPDATE public.profiles
-- SET is_admin = true
-- WHERE email = 'user-email@example.com';

-- Example: Check all admin users
-- SELECT id, nome, email, is_admin
-- FROM public.profiles
-- WHERE is_admin = true;

-- Example: Check if current user is admin
-- SELECT is_admin
-- FROM public.profiles
-- WHERE id = auth.uid();
