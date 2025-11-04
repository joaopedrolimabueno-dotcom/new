/*
  # Remove Stripe Integration

  1. Cleanup Operations
    - Drop Stripe-related views: `stripe_user_subscriptions`, `stripe_user_orders`
    - Drop Stripe tables: `stripe_orders`, `stripe_subscriptions`, `stripe_customers`
    - Drop custom enum types: `stripe_order_status`, `stripe_subscription_status`
    - Drop all associated RLS policies

  2. Security
    - Safely removes all Stripe integration components
    - Uses IF EXISTS to prevent errors if already removed
    - Cascades drops to remove dependencies
*/

-- Drop views first (depend on tables)
DROP VIEW IF EXISTS stripe_user_orders;
DROP VIEW IF EXISTS stripe_user_subscriptions;

-- Drop policies (automatically dropped with tables, but explicit for clarity)
DROP POLICY IF EXISTS "Users can view their own order data" ON stripe_orders;
DROP POLICY IF EXISTS "Users can view their own subscription data" ON stripe_subscriptions;
DROP POLICY IF EXISTS "Users can view their own customer data" ON stripe_customers;

-- Drop tables
DROP TABLE IF EXISTS stripe_orders CASCADE;
DROP TABLE IF EXISTS stripe_subscriptions CASCADE;
DROP TABLE IF EXISTS stripe_customers CASCADE;

-- Drop enum types
DROP TYPE IF EXISTS stripe_order_status;
DROP TYPE IF EXISTS stripe_subscription_status;