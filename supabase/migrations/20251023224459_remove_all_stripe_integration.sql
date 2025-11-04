/*
  # Complete Stripe Integration Removal

  1. Dropped Tables
    - `stripe_webhook_events` - Webhook event logging
    - `stripe_transactions` - Transaction records
    - `stripe_subscriptions` - User subscriptions
    - `stripe_prices` - Product pricing
    - `stripe_products` - Stripe products
    - `stripe_customers` - Customer records
  
  2. Profile Table Changes
    - Remove `stripe_customer_id` column
    - Remove `subscription_status` column
    - Remove `subscription_expires_at` column
  
  3. Security
    - All RLS policies automatically removed with tables
*/

-- Drop all Stripe tables in reverse order of dependencies
DROP TABLE IF EXISTS stripe_webhook_events CASCADE;
DROP TABLE IF EXISTS stripe_transactions CASCADE;
DROP TABLE IF EXISTS stripe_subscriptions CASCADE;
DROP TABLE IF EXISTS stripe_prices CASCADE;
DROP TABLE IF EXISTS stripe_products CASCADE;
DROP TABLE IF EXISTS stripe_customers CASCADE;

-- Remove Stripe columns from profiles table
ALTER TABLE profiles 
  DROP COLUMN IF EXISTS stripe_customer_id,
  DROP COLUMN IF EXISTS subscription_status,
  DROP COLUMN IF EXISTS subscription_expires_at;