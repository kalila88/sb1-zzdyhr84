/*
  # Fix Security and Performance Issues

  1. Critical Security Fixes
    - Enable RLS on admin_users table (CRITICAL - was accidentally disabled)
    - Fix is_admin() function search_path mutability
    - Consolidate multiple permissive RLS policies

  2. Performance Optimizations
    - Add indexes for all unindexed foreign keys
    - Remove unused indexes

  3. Foreign Key Indexes Added
    - admin_users: approved_by, created_by
    - returns: sale_id
    - sales: order_status_id, payment_method_id, product_id, shop_name_id, traffic_source_id

  4. Security Notes
    - Multiple permissive policies consolidated where possible
    - RLS re-enabled on admin_users table
    - Function search_path fixed to prevent injection attacks
*/

-- CRITICAL: Re-enable RLS on admin_users (was disabled during debugging)
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Fix is_admin function to have immutable search_path
CREATE OR REPLACE FUNCTION is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = user_uuid 
      AND is_active = true
      AND status = 'approved'
  );
END;
$$;

-- Add missing indexes for foreign keys to improve query performance
CREATE INDEX IF NOT EXISTS idx_admin_users_approved_by ON admin_users(approved_by);
CREATE INDEX IF NOT EXISTS idx_admin_users_created_by ON admin_users(created_by);
CREATE INDEX IF NOT EXISTS idx_returns_sale_id ON returns(sale_id);
CREATE INDEX IF NOT EXISTS idx_sales_order_status_id ON sales(order_status_id);
CREATE INDEX IF NOT EXISTS idx_sales_payment_method_id ON sales(payment_method_id);
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_shop_name_id ON sales(shop_name_id);
CREATE INDEX IF NOT EXISTS idx_sales_traffic_source_id ON sales(traffic_source_id);

-- Remove unused indexes
DROP INDEX IF EXISTS idx_admin_users_status;
DROP INDEX IF EXISTS idx_admin_users_role;

-- Consolidate multiple permissive policies for admin_users SELECT
-- Drop the redundant "Approved admins can read all admin data" policy
-- Keep "Users can read own admin record" as it's more specific and efficient
DROP POLICY IF EXISTS "Approved admins can read all admin data" ON admin_users;

-- Recreate it as a separate policy that allows approved admins to see all admin records
CREATE POLICY "Approved admins can read all admin data"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    -- User can read their own record
    (user_id = auth.uid())
    OR
    -- OR user is an approved admin/moderator and can see all records
    (EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid() 
        AND status = 'approved'
        AND is_active = true
    ))
  );

-- Drop the now-redundant "Users can read own admin record" policy
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;

-- Consolidate UPDATE policies
-- Drop individual update policies
DROP POLICY IF EXISTS "Admins can update admin users" ON admin_users;
DROP POLICY IF EXISTS "Admins can update own data" ON admin_users;
DROP POLICY IF EXISTS "Moderators can approve or decline admins" ON admin_users;

-- Create consolidated UPDATE policy
CREATE POLICY "Admins and moderators can update admin users"
  ON admin_users
  FOR UPDATE
  TO authenticated
  USING (
    -- User can update their own basic data (name, email) but not role/status
    (user_id = auth.uid())
    OR
    -- OR user is an approved admin/moderator
    (EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
        AND status = 'approved'
        AND is_active = true
        AND role IN ('admin', 'moderator')
    ))
  )
  WITH CHECK (
    -- When updating own record, can't change role or status
    (
      user_id = auth.uid() 
      AND role = (SELECT role FROM admin_users WHERE user_id = auth.uid())
      AND status = (SELECT status FROM admin_users WHERE user_id = auth.uid())
    )
    OR
    -- Approved admins/moderators can change anything
    (EXISTS (
      SELECT 1 FROM admin_users
      WHERE user_id = auth.uid()
        AND status = 'approved'
        AND is_active = true
        AND role IN ('admin', 'moderator')
    ))
  );
