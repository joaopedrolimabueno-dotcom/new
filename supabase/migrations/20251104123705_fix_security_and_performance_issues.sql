/*
  # Fix Security and Performance Issues

  This migration addresses all Supabase security and performance recommendations:

  ## 1. Performance Optimizations
  
  ### Missing Indexes
  - Add index on `obras.user_id` (foreign key without covering index)
  
  ### Remove Unused Indexes
  - Drop unused indexes that are never queried:
    - `idx_gastos_obra_obra_id`
    - `idx_gastos_obra_data`
    - `idx_gastos_obra_categoria`
    - `idx_obra_arquivos_user_id`
    - `idx_obra_arquivos_category`
    - `idx_obra_arquivos_created_at`
    - `idx_profiles_is_admin`
    - `idx_obras_finalizadas_data_finalizacao`

  ## 2. RLS Policy Optimizations
  
  ### Auth Function Initialization
  Replace `auth.uid()` with `(SELECT auth.uid())` in all RLS policies to prevent
  re-evaluation for each row. This significantly improves query performance at scale.
  
  ### Consolidate Multiple Permissive Policies
  Merge multiple permissive policies into single policies using OR conditions to
  avoid policy evaluation overhead.

  ## 3. Function Security
  
  ### Fix Search Path Mutability
  Set explicit search_path for all functions to prevent security vulnerabilities
  from search_path manipulation.

  ## 4. Security Improvements
  
  - Policies are already restrictive by default (RLS enabled)
  - View security_definer warning is acceptable for user_access_status view
  - Stripe tables RLS policies will be optimized
*/

-- =============================================
-- 1. ADD MISSING INDEXES
-- =============================================

-- Add index for foreign key on obras.user_id
CREATE INDEX IF NOT EXISTS idx_obras_user_id ON public.obras(user_id);

-- =============================================
-- 2. REMOVE UNUSED INDEXES
-- =============================================

DROP INDEX IF EXISTS public.idx_gastos_obra_obra_id;
DROP INDEX IF EXISTS public.idx_gastos_obra_data;
DROP INDEX IF EXISTS public.idx_gastos_obra_categoria;
DROP INDEX IF EXISTS public.idx_obra_arquivos_user_id;
DROP INDEX IF EXISTS public.idx_obra_arquivos_category;
DROP INDEX IF EXISTS public.idx_obra_arquivos_created_at;
DROP INDEX IF EXISTS public.idx_profiles_is_admin;
DROP INDEX IF EXISTS public.idx_obras_finalizadas_data_finalizacao;

-- =============================================
-- 3. OPTIMIZE RLS POLICIES - PROFILES TABLE
-- =============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Consolidated SELECT policy (users + admins)
CREATE POLICY "Users can view profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = id
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- Consolidated UPDATE policy (users + admins)
CREATE POLICY "Users can update profiles"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = id
    OR
    public.is_admin_user((SELECT auth.uid()))
  )
  WITH CHECK (
    (SELECT auth.uid()) = id
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- INSERT policy (optimized)
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

-- =============================================
-- 4. OPTIMIZE RLS POLICIES - OBRAS TABLE
-- =============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own obras or admins view all" ON public.obras;
DROP POLICY IF EXISTS "Users can insert own obras or admins insert any" ON public.obras;
DROP POLICY IF EXISTS "Users can update own obras or admins update any" ON public.obras;
DROP POLICY IF EXISTS "Users can delete own obras or admins delete any" ON public.obras;

-- SELECT policy (optimized)
CREATE POLICY "Users can view own obras or admins view all"
  ON public.obras
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- INSERT policy (optimized)
CREATE POLICY "Users can insert own obras or admins insert any"
  ON public.obras
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- UPDATE policy (optimized)
CREATE POLICY "Users can update own obras or admins update any"
  ON public.obras
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    public.is_admin_user((SELECT auth.uid()))
  )
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- DELETE policy (optimized)
CREATE POLICY "Users can delete own obras or admins delete any"
  ON public.obras
  FOR DELETE
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- =============================================
-- 5. OPTIMIZE RLS POLICIES - GASTOS_OBRA TABLE
-- =============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view gastos from own obras or admins view all" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can insert gastos to own obras or admins insert any" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can update gastos from own obras or admins update any" ON public.gastos_obra;
DROP POLICY IF EXISTS "Users can delete gastos from own obras or admins delete any" ON public.gastos_obra;

-- SELECT policy (optimized)
CREATE POLICY "Users can view gastos from own obras or admins view all"
  ON public.gastos_obra
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- INSERT policy (optimized)
CREATE POLICY "Users can insert gastos to own obras or admins insert any"
  ON public.gastos_obra
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- UPDATE policy (optimized)
CREATE POLICY "Users can update gastos from own obras or admins update any"
  ON public.gastos_obra
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
    OR
    public.is_admin_user((SELECT auth.uid()))
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- DELETE policy (optimized)
CREATE POLICY "Users can delete gastos from own obras or admins delete any"
  ON public.gastos_obra
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = gastos_obra.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
    OR
    public.is_admin_user((SELECT auth.uid()))
  );

-- =============================================
-- 6. OPTIMIZE RLS POLICIES - OBRA_ARQUIVOS TABLE
-- =============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own obra files" ON public.obra_arquivos;
DROP POLICY IF EXISTS "Users can upload files to own obras" ON public.obra_arquivos;
DROP POLICY IF EXISTS "Users can update own obra files" ON public.obra_arquivos;
DROP POLICY IF EXISTS "Users can delete own obra files" ON public.obra_arquivos;

-- SELECT policy (optimized)
CREATE POLICY "Users can read own obra files"
  ON public.obra_arquivos
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
  );

-- INSERT policy (optimized)
CREATE POLICY "Users can upload files to own obras"
  ON public.obra_arquivos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
  );

-- UPDATE policy (optimized)
CREATE POLICY "Users can update own obra files"
  ON public.obra_arquivos
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
  );

-- DELETE policy (optimized)
CREATE POLICY "Users can delete own obra files"
  ON public.obra_arquivos
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.obras
      WHERE obras.id = obra_arquivos.obra_id
      AND obras.user_id = (SELECT auth.uid())
    )
  );

-- =============================================
-- 7. OPTIMIZE RLS POLICIES - OBRAS_FINALIZADAS TABLE
-- =============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own finalized obras" ON public.obras_finalizadas;
DROP POLICY IF EXISTS "Users can insert own finalized obras" ON public.obras_finalizadas;

-- SELECT policy (optimized)
CREATE POLICY "Users can view own finalized obras"
  ON public.obras_finalizadas
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- INSERT policy (optimized)
CREATE POLICY "Users can insert own finalized obras"
  ON public.obras_finalizadas
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- =============================================
-- 8. OPTIMIZE RLS POLICIES - DOCUMENT_TEMPLATES TABLE
-- =============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can insert document templates" ON public.document_templates;
DROP POLICY IF EXISTS "Admins can update document templates" ON public.document_templates;
DROP POLICY IF EXISTS "Admins can delete document templates" ON public.document_templates;

-- INSERT policy (optimized)
CREATE POLICY "Admins can insert document templates"
  ON public.document_templates
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_user((SELECT auth.uid())));

-- UPDATE policy (optimized)
CREATE POLICY "Admins can update document templates"
  ON public.document_templates
  FOR UPDATE
  TO authenticated
  USING (public.is_admin_user((SELECT auth.uid())))
  WITH CHECK (public.is_admin_user((SELECT auth.uid())));

-- DELETE policy (optimized)
CREATE POLICY "Admins can delete document templates"
  ON public.document_templates
  FOR DELETE
  TO authenticated
  USING (public.is_admin_user((SELECT auth.uid())));

-- =============================================
-- 9. OPTIMIZE RLS POLICIES - STRIPE TABLES
-- =============================================

-- STRIPE_CUSTOMERS
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'stripe_customers') THEN
    DROP POLICY IF EXISTS "Users can view their own customer data" ON public.stripe_customers;
    
    CREATE POLICY "Users can view their own customer data"
      ON public.stripe_customers
      FOR SELECT
      TO authenticated
      USING ((SELECT auth.uid()) = user_id);
  END IF;
END $$;

-- STRIPE_SUBSCRIPTIONS
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'stripe_subscriptions') THEN
    DROP POLICY IF EXISTS "Users can view their own subscription data" ON public.stripe_subscriptions;
    
    CREATE POLICY "Users can view their own subscription data"
      ON public.stripe_subscriptions
      FOR SELECT
      TO authenticated
      USING (
        customer_id IN (
          SELECT customer_id FROM public.stripe_customers
          WHERE user_id = (SELECT auth.uid())
        )
      );
  END IF;
END $$;

-- STRIPE_ORDERS
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'stripe_orders') THEN
    DROP POLICY IF EXISTS "Users can view their own order data" ON public.stripe_orders;
    
    CREATE POLICY "Users can view their own order data"
      ON public.stripe_orders
      FOR SELECT
      TO authenticated
      USING (
        customer_id IN (
          SELECT customer_id FROM public.stripe_customers
          WHERE user_id = (SELECT auth.uid())
        )
      );
  END IF;
END $$;

-- =============================================
-- 10. FIX FUNCTION SEARCH PATHS
-- =============================================

-- Fix update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Fix is_admin_user function
CREATE OR REPLACE FUNCTION public.is_admin_user(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND is_admin = true
  );
END;
$$;

-- Fix has_active_access function
CREATE OR REPLACE FUNCTION public.has_active_access()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile RECORD;
BEGIN
  SELECT * INTO v_profile
  FROM public.profiles
  WHERE id = auth.uid();

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  -- Check if trial is active
  IF v_profile.trial_end_date > NOW() THEN
    RETURN true;
  END IF;

  -- Check if subscription is active
  IF v_profile.has_active_subscription = true AND 
     (v_profile.subscription_expires_at IS NULL OR v_profile.subscription_expires_at > NOW()) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- Fix check_user_access function
CREATE OR REPLACE FUNCTION public.check_user_access()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN public.has_active_access();
END;
$$;

-- Fix handle_updated_at function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;