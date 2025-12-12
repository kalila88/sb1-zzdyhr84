/*
  # Fix Security and Performance Issues

  ## Overview
  This migration addresses multiple security and performance issues identified by Supabase:
  1. Optimize RLS policies to prevent re-evaluation on each row
  2. Consolidate duplicate SELECT policies on admin_users
  3. Remove unused indexes to reduce overhead

  ## Changes

  ### 1. RLS Policy Optimization
  Problem: Policies using auth.uid() are re-evaluated for each row, causing performance issues
  Solution: Wrap auth.uid() with (select auth.uid()) to evaluate once per query
  
  Policies Updated:
  - Users can read own admin record - Changed auth.uid() to (select auth.uid())
  - Admins can view all admin records - Changed is_admin(auth.uid()) to is_admin((select auth.uid()))

  ### 2. Consolidate Multiple Permissive Policies
  Problem: Table has overlapping SELECT policies for authenticated role
  Solution: Merge into single policy that handles both cases
  
  Old Policies:
  - Users can read own admin record - Users can read their own record
  - Admins can view all admin records - Admins can read all records
  
  New Policy:
  - Authenticated users can view admin records - Combines both use cases efficiently

  ### 3. Remove Unused Indexes
  Reason: These indexes are not being used and add overhead to write operations
  
  Indexes Removed:
  - idx_sales_product_id - Foreign key index on sales.product_id
  - idx_sales_traffic_source_id - Foreign key index on sales.traffic_source_id
  - idx_sales_payment_method_id - Foreign key index on sales.payment_method_id
  - idx_sales_shop_name_id - Foreign key index on sales.shop_name_id
  - idx_sales_order_status_id - Foreign key index on sales.order_status_id
  - idx_returns_sale_id - Foreign key index on returns.sale_id
  - idx_admin_users_email - Index on admin_users.email (already has unique constraint)
  - idx_admin_users_created_by - Foreign key index on admin_users.created_by

  Note: These can be re-added later if the application scales and queries slow down.
  For small datasets, sequential scans are often faster than index scans.

  ## Security Notes
  - RLS policies remain secure, just optimized for performance
  - All authentication checks are maintained
  - Consolidated policy is equivalent to previous separate policies

  ## Performance Impact
  - Query Performance: Improved by reducing auth function re-evaluation
  - Write Performance: Improved by removing unused indexes
  - Storage: Reduced by removing unused indexes
*/

-- Step 1: Drop existing SELECT policies on admin_users
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;
DROP POLICY IF EXISTS "Admins can view all admin records" ON admin_users;

-- Step 2: Create consolidated and optimized SELECT policy
CREATE POLICY "Authenticated users can view admin records"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = user_id OR is_admin((select auth.uid()))
  );

-- Step 3: Remove unused indexes from sales table
DROP INDEX IF EXISTS idx_sales_product_id;
DROP INDEX IF EXISTS idx_sales_traffic_source_id;
DROP INDEX IF EXISTS idx_sales_payment_method_id;
DROP INDEX IF EXISTS idx_sales_shop_name_id;
DROP INDEX IF EXISTS idx_sales_order_status_id;

-- Step 4: Remove unused index from returns table
DROP INDEX IF EXISTS idx_returns_sale_id;

-- Step 5: Remove unused indexes from admin_users table
DROP INDEX IF EXISTS idx_admin_users_email;
DROP INDEX IF EXISTS idx_admin_users_created_by;
