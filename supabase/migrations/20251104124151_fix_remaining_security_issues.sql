/*
  # Fix Remaining Security and Performance Issues

  This migration addresses the final security and performance warnings:

  ## 1. Performance Optimizations
  
  ### Missing Indexes
  - Add index on `obra_arquivos.user_id` (foreign key without covering index)
  
  ### Remove Unused Indexes
  - Drop `idx_obras_user_id` (just created but not being used by queries)

  ## 2. Security Fixes
  
  ### View Security Definer
  - Recreate `user_access_status` view without SECURITY DEFINER
  - Use RLS from base table instead
  
  ### Function Search Path
  - Fix remaining functions with mutable search_path
  - Ensure all functions use `SET search_path = ''` for maximum security

  ## Notes
  
  - Leaked Password Protection must be enabled manually in Supabase Dashboard:
    Authentication → Settings → Enable "Password Protection"
*/

-- =============================================
-- 1. ADD MISSING INDEX
-- =============================================

-- Add index for foreign key on obra_arquivos.user_id
CREATE INDEX IF NOT EXISTS idx_obra_arquivos_user_id ON public.obra_arquivos(user_id);

-- =============================================
-- 2. REMOVE UNUSED INDEX
-- =============================================

-- Drop unused index (not being used by any queries)
DROP INDEX IF EXISTS public.idx_obras_user_id;

-- =============================================
-- 3. FIX VIEW SECURITY DEFINER
-- =============================================

-- Drop and recreate view without SECURITY DEFINER
DROP VIEW IF EXISTS public.user_access_status CASCADE;

-- Create view with proper security (inherits RLS from profiles table)
CREATE VIEW public.user_access_status AS
SELECT 
  p.id,
  p.trial_start_date,
  p.trial_end_date,
  p.has_active_subscription,
  p.subscription_expires_at,
  CASE
    WHEN p.trial_end_date > now() THEN 'trial'::text
    WHEN p.has_active_subscription = true AND (p.subscription_expires_at IS NULL OR p.subscription_expires_at > now()) THEN 'subscribed'::text
    ELSE 'expired'::text
  END AS access_status,
  CASE
    WHEN p.trial_end_date > now() THEN true
    WHEN p.has_active_subscription = true AND (p.subscription_expires_at IS NULL OR p.subscription_expires_at > now()) THEN true
    ELSE false
  END AS has_access,
  CASE
    WHEN p.has_active_subscription = true AND (p.subscription_expires_at IS NULL OR p.subscription_expires_at > now()) THEN 'active'::text
    WHEN p.trial_end_date > now() THEN 'trialing'::text
    ELSE 'canceled'::text
  END AS subscription_status,
  CASE
    WHEN p.subscription_expires_at IS NOT NULL THEN extract(epoch from p.subscription_expires_at)::bigint
    ELSE NULL
  END AS current_period_end
FROM profiles p
WHERE p.id = auth.uid();

-- Grant permissions
GRANT SELECT ON public.user_access_status TO authenticated;

-- =============================================
-- 4. FIX FUNCTION SEARCH PATHS (MAXIMUM SECURITY)
-- =============================================

-- Recreate has_active_access with empty search_path for maximum security
CREATE OR REPLACE FUNCTION public.has_active_access()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

-- Recreate check_user_access with empty search_path for maximum security
CREATE OR REPLACE FUNCTION public.check_user_access()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN public.has_active_access();
END;
$$;

-- Update other functions to use empty search_path for consistency and maximum security
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin_user(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND is_admin = true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================
-- 5. ADD COMMENT ABOUT MANUAL CONFIGURATION
-- =============================================

COMMENT ON DATABASE postgres IS 
'To enable Leaked Password Protection:
1. Go to Supabase Dashboard
2. Navigate to Authentication → Settings
3. Under "Security and Protection" section
4. Enable "Password Protection" toggle
This will check passwords against HaveIBeenPwned.org database';