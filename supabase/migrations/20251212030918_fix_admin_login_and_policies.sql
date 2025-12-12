/*
  # Fix Admin Login and RLS Policies

  1. Updates
    - Update is_admin() function to check status = 'approved'
    - Clean up conflicting RLS policies
    - Add policy for users to read their own admin record (for login check)

  2. Security
    - Ensure approved admins can access system
    - Allow users to check their own approval status during login
*/

-- Update is_admin function to check approved status
CREATE OR REPLACE FUNCTION is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Drop old/conflicting policies
DROP POLICY IF EXISTS "Authenticated users can view admin records" ON admin_users;
DROP POLICY IF EXISTS "Allow first admin creation or admins can create" ON admin_users;

-- Add policy for users to read their own record (needed for login status check)
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;
CREATE POLICY "Users can read own admin record"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());