/*
  # Add Admin Role and Approval System

  1. Changes to admin_users table
    - Add `role` column (moderator/admin) with default 'admin'
    - Add `status` column (pending/approved/declined) with default 'pending'
    - Add `approved_by` column to track who approved
    - Add `approved_at` column to track when approved

  2. Security Updates
    - Update RLS policies to allow anyone to register (status=pending)
    - Only moderators can approve/decline registrations
    - Only approved admins can login and access data
    - First admin created automatically approved as moderator

  3. Performance
    - Add index on status for faster queries
    - Add index on role for filtering
*/

-- Add new columns to admin_users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_users' AND column_name = 'role'
  ) THEN
    ALTER TABLE admin_users ADD COLUMN role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'moderator'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_users' AND column_name = 'status'
  ) THEN
    ALTER TABLE admin_users ADD COLUMN status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_users' AND column_name = 'approved_by'
  ) THEN
    ALTER TABLE admin_users ADD COLUMN approved_by uuid REFERENCES admin_users(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_users' AND column_name = 'approved_at'
  ) THEN
    ALTER TABLE admin_users ADD COLUMN approved_at timestamptz;
  END IF;
END $$;

-- Update existing admin to be approved moderator
UPDATE admin_users 
SET status = 'approved', role = 'moderator'
WHERE status = 'pending' OR status IS NULL;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_admin_users_status ON admin_users(status);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);

-- Drop existing policies
DROP POLICY IF EXISTS "Allow initial admin setup" ON admin_users;
DROP POLICY IF EXISTS "Admin users can read all admin data" ON admin_users;
DROP POLICY IF EXISTS "Admin users can update own data" ON admin_users;

-- New RLS Policies

-- Policy 1: Anyone can register (insert as pending)
CREATE POLICY "Anyone can register as pending admin"
  ON admin_users
  FOR INSERT
  WITH CHECK (status = 'pending');

-- Policy 2: Approved admins can read all admin data
CREATE POLICY "Approved admins can read all admin data"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid()
      AND status = 'approved'
    )
  );

-- Policy 3: Moderators can update any admin (for approval/decline)
CREATE POLICY "Moderators can approve or decline admins"
  ON admin_users
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE id = auth.uid()
      AND role = 'moderator'
      AND status = 'approved'
    )
  );

-- Policy 4: Admins can update own data (but not role/status)
CREATE POLICY "Admins can update own data"
  ON admin_users
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM admin_users WHERE id = auth.uid())
    AND status = (SELECT status FROM admin_users WHERE id = auth.uid())
  );