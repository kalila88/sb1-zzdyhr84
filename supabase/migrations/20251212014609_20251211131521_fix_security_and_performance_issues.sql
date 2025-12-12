/*
  # Fix Security and Performance Issues
  
  ## Overview
  This migration addresses several security and performance issues identified in the database audit.
  
  ## Changes Made
  
  ### 1. Add Missing Index
  - Add index on `admin_users.created_by` foreign key column for better query performance
  
  ### 2. Optimize RLS Policies
  - Update all RLS policies on `admin_users` table to use `(select auth.uid())` pattern
  - This prevents re-evaluation of auth functions for each row, improving performance at scale
  - Affected policies:
    - "Admins can view all admin users"
    - "Allow first admin creation or admins can create"
    - "Admins can update admin users"
    - "Admins can delete admin users"
  
  ### 3. Fix Function Search Path
  - Add `SET search_path = ''` to functions to prevent role mutable search_path issues
  - Functions fixed:
    - `update_updated_at_column()`
    - `is_admin(uuid)`
  
  ## Security Impact
  - Improved RLS performance for large datasets
  - Eliminated search_path vulnerabilities in functions
  - Better query performance with proper indexing
  
  ## Notes
  - These changes are backward compatible
  - No data migration required
  - Existing functionality remains unchanged
*/

-- 1. Add index on created_by foreign key
CREATE INDEX IF NOT EXISTS idx_admin_users_created_by ON admin_users(created_by);

-- 2. Recreate is_admin function with proper search_path
CREATE OR REPLACE FUNCTION is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = user_uuid AND is_active = true
  );
END;
$$;

-- 3. Recreate update_updated_at_column function with proper search_path
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 4. Drop existing RLS policies on admin_users
DROP POLICY IF EXISTS "Admins can view all admin users" ON admin_users;
DROP POLICY IF EXISTS "Allow first admin creation or admins can create" ON admin_users;
DROP POLICY IF EXISTS "Admins can update admin users" ON admin_users;
DROP POLICY IF EXISTS "Admins can delete admin users" ON admin_users;

-- 5. Recreate RLS policies with optimized pattern (select auth.uid())
CREATE POLICY "Admins can view all admin users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (public.is_admin((select auth.uid())));

CREATE POLICY "Allow first admin creation or admins can create"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    NOT EXISTS (SELECT 1 FROM public.admin_users LIMIT 1)
    OR public.is_admin((select auth.uid()))
  );

CREATE POLICY "Admins can update admin users"
  ON admin_users FOR UPDATE
  TO authenticated
  USING (public.is_admin((select auth.uid())))
  WITH CHECK (public.is_admin((select auth.uid())));

CREATE POLICY "Admins can delete admin users"
  ON admin_users FOR DELETE
  TO authenticated
  USING (public.is_admin((select auth.uid())));