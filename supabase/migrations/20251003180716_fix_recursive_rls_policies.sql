/*
  # Fix Recursive RLS Policy Definition for Admin Access Control

  ## Problem
  The existing RLS policies create a recursive definition error because they query
  the profiles table from within policies on the profiles table itself:
  
  ```sql
  (SELECT is_admin FROM public.profiles WHERE id = auth.uid()) = true
  ```
  
  When Postgres evaluates RLS policies on the profiles table, it encounters this
  subquery which tries to SELECT from profiles again, creating a circular dependency
  that results in HTTP 500 errors.

  ## Solution
  Create a security definer function that bypasses RLS to safely check admin status.
  This function acts as a "circuit breaker" that prevents recursive policy evaluation.
  Then update all policies to use this function instead of direct subqueries.

  ## Changes

  ### 1. Helper Function
  - `is_admin_user(user_id uuid)` - Security definer function to check admin status
    - Returns boolean indicating if the given user is an admin
    - Uses SECURITY DEFINER to bypass RLS when checking profiles table
    - Safe because it only reads is_admin flag, doesn't expose other data

  ### 2. Profiles Table Policies
  - Separate policies for regular users and admins to avoid OR conditions
  - "Users can view own profile" - Users see their own profile only
  - "Admins can view all profiles" - Admins see all profiles using helper function
  - "Users can update own profile" - Users update their own profile only
  - "Admins can update any profile" - Admins update any profile using helper function
  - "Users can insert own profile" - Unchanged, no admin check needed

  ### 3. Obras Table Policies
  - Update all four policies (SELECT, INSERT, UPDATE, DELETE)
  - Replace subquery with helper function call
  - Maintain logic: users access own obras OR admins access all obras

  ### 4. Gastos Obra Table Policies
  - Update all four policies (SELECT, INSERT, UPDATE, DELETE)
  - Replace subquery with helper function call
  - Keep EXISTS check for obra ownership combined with admin function

  ## Security Notes
  - SECURITY DEFINER functions must be carefully reviewed for safety
  - This function only reads a single boolean flag (is_admin)
  - No user data is exposed through this function
  - The function maintains complete data isolation between users
  - Only the admin status check bypasses RLS, all other checks remain active

  ## Testing
  After applying this migration:
  1. Regular users should see only their own profiles, obras, and gastos
  2. Admin users should see all profiles, obras, and gastos
  3. No HTTP 500 errors should occur when querying any table
  4. Policy evaluation should not cause recursive definition errors
*/

-- ============================================
-- 1. Create Helper Function for Admin Check
-- ============================================

-- Drop function if it exists (for migration idempotency)
DROP FUNCTION IF EXISTS public.is_admin_user(uuid);

-- Create security definer function to check admin status
-- This function bypasses RLS to prevent recursive policy evaluation
CREATE OR REPLACE FUNCTION public.is_admin_user(user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = user_id LIMIT 1),
    false
  );
$$;

-- Add comment explaining the function's purpose
COMMENT ON FUNCTION public.is_admin_user(uuid) IS 
'Safely checks if a user is an admin without triggering RLS recursion. Uses SECURITY DEFINER to bypass RLS policies on profiles table.';

-- ============================================
-- 2. Update Profiles Table RLS Policies
-- ============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile or admins view all" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile or admins update any" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.is_admin_user(auth.uid()));

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Policy: Admins can update any profile
CREATE POLICY "Admins can update any profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_user(auth.uid()))
  WITH CHECK (public.is_admin_user(auth.uid()));

-- Policy: Users can insert their own profile (unchanged)
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- ============================================
-- 3. Update Obras Table RLS Policies
-- ============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own obras or admins view all" ON public.obras;
DROP POLICY IF EXISTS "Users can insert own obras or admins insert any" ON public.obras;
DROP POLICY IF EXISTS "Users can update own obras or admins update any" ON public.obras;
DROP POLICY IF EXISTS "Users can delete own obras or admins delete any" ON public.obras;
DROP POLICY IF EXISTS "Users can view own obras" ON public.obras;
DROP POLICY IF EXISTS "Users can insert own obras" ON public.obras;
DROP POLICY IF EXISTS "Users can update own obras" ON public.obras;
DROP POLICY IF EXISTS "Users can delete own obras" ON public.obras;

-- Policy: Users can view own obras OR admins can view all obras
CREATE POLICY "Users can view own obras or admins view all"
  ON public.obras
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR
    public.is_admin_user(auth.uid())
  );

-- Policy: Users can insert own obras OR admins can insert any obra
CREATE POLICY "Users can insert own obras or admins insert any"
  ON public.obras
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    OR
    public.is_admin_user(auth.uid())
  );

-- Policy: Users can update own obras OR admins can update any obra
CREATE POLICY "Users can update own obras or admins update any"
  ON public.obras
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR
    public.is_admin_user(auth.uid())
  )
  WITH CHECK (
    auth.uid() = user_id
    OR
    public.is_admin_user(auth.uid())
  );

-- Policy: Users can delete own obras OR admins can delete any obra
CREATE POLICY "Users can delete own obras or admins delete any"
  ON public.obras
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = user_id
    OR
    public.is_admin_user(auth.uid())
  );

-- ============================================
-- 4. Update Gastos Obra Table RLS Policies
-- ============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view gastos from own obras or admins view all" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can insert gastos to own obras or admins insert any" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can update gastos from own obras or admins update any" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can delete gastos from own obras or admins delete any" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can view gastos from own obras" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can insert gastos to own obras" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can update gastos from own obras" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can delete gastos from own obras" ON public.gastos_obra;

-- Policy: Users can view gastos from own obras OR admins can view all gastos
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
    public.is_admin_user(auth.uid())
  );

-- Policy: Users can insert gastos to own obras OR admins can insert any gasto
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
    public.is_admin_user(auth.uid())
  );

-- Policy: Users can update gastos from own obras OR admins can update any gasto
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
    public.is_admin_user(auth.uid())
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = auth.uid()
    )
    OR
    public.is_admin_user(auth.uid())
  );

-- Policy: Users can delete gastos from own obras OR admins can delete any gasto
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
    public.is_admin_user(auth.uid())
  );

-- ============================================
-- 5. Example Queries for Testing
-- ============================================

-- Example: Check if current user is admin
-- SELECT public.is_admin_user(auth.uid());

-- Example: Promote a user to admin (replace email with actual user email)
-- UPDATE public.profiles
-- SET is_admin = true
-- WHERE email = 'admin@example.com';

-- Example: Check all admin users
-- SELECT id, nome, email, is_admin
-- FROM public.profiles
-- WHERE is_admin = true;

-- Example: Test profile access as regular user
-- SELECT * FROM public.profiles;
-- (Should return only current user's profile)

-- Example: Test profile access as admin
-- SELECT * FROM public.profiles;
-- (Should return all profiles if current user is admin)
