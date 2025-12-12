/*
  # Allow Initial Admin Setup
  
  ## Overview
  Allows creation of the first admin user when no admins exist yet.
  This solves the chicken-and-egg problem where you need to be an admin to create an admin.
  
  ## Changes
  1. Add policy to allow INSERT when admin_users table is empty
  2. This policy will automatically become inactive once the first admin is created
  
  ## Security
  - Only works when there are zero admin users
  - Automatically disabled after first admin is created
  - Still requires authentication
*/

-- Drop existing insert policy
DROP POLICY IF EXISTS "Admins can create new admin users" ON admin_users;

-- Create new insert policy that allows first admin creation
CREATE POLICY "Allow first admin creation or admins can create"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Allow if table is empty (first admin) OR user is already an admin
    NOT EXISTS (SELECT 1 FROM admin_users LIMIT 1)
    OR is_admin(auth.uid())
  );
