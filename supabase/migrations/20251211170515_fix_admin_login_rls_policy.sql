/*
  # Fix Admin Login RLS Policy

  ## Problem
  - Users cannot login because of circular dependency in RLS policies
  - SELECT policy requires user to be admin (via is_admin function)
  - But user needs to read admin_users table first to verify they are admin during login

  ## Solution
  - Add new SELECT policy that allows authenticated users to read their own admin record
  - Keep existing policy for viewing all admin users (when already logged in as admin)
  - This breaks the circular dependency

  ## Changes
  1. Drop existing restrictive SELECT policy
  2. Add policy: Users can read their own admin record
  3. Add policy: Admins can view all admin records
*/

-- Drop the restrictive policy
DROP POLICY IF EXISTS "Admins can view all admin users" ON admin_users;

-- Allow authenticated users to read their own admin record (needed for login)
CREATE POLICY "Users can read own admin record"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow admins to view all admin records (for admin management)
CREATE POLICY "Admins can view all admin records"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    is_admin(auth.uid()) 
    AND auth.uid() != user_id  -- Don't duplicate with "own record" policy
  );
