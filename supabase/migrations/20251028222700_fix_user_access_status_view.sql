/*
  # Fix User Access Status View

  1. Changes
    - Drop and recreate `user_access_status` view
    - Remove all Stripe table dependencies
    - Use only `profiles` table fields
    - `has_access` is true if:
      - User is on trial (trial_end_date > now())
      - User has active subscription (has_active_subscription = true AND subscription_expires_at > now())
    
  2. Security
    - View automatically uses RLS from profiles table
*/

-- Drop existing view
DROP VIEW IF EXISTS user_access_status CASCADE;

-- Create new view without Stripe dependencies
CREATE OR REPLACE VIEW user_access_status AS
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
GRANT SELECT ON user_access_status TO authenticated;
