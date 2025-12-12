# Admin User Setup Guide

This application requires admin authentication to access the dashboard. Follow these steps to create the initial admin user.

## Initial Admin Credentials

**Email:** admubaid@gmail.com
**Password:** aldira1623
**Name:** Admin Ubaid

## Setup Methods

### Method 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Users**
3. Click **Add user** → **Create new user**
4. Fill in the details:
   - Email: `admubaid@gmail.com`
   - Password: `aldira1623`
   - Confirm email: ✓ (check this)
   - Auto Confirm User: ✓ (check this)
5. Click **Create user**
6. Copy the **User UID** that was created
7. Navigate to **SQL Editor**
8. Run this SQL query (replace `YOUR_USER_ID` with the copied UID):

```sql
INSERT INTO admin_users (user_id, email, name, is_active)
VALUES ('YOUR_USER_ID', 'admubaid@gmail.com', 'Admin Ubaid', true);
```

### Method 2: Using SQL Editor Only

If you have the service role key, you can run this in the SQL Editor:

```sql
-- This will create both the auth user and admin entry
-- Note: This requires proper permissions

-- First, create the auth user via Supabase Dashboard as described in Method 1
-- Then run this query with the created user_id

INSERT INTO admin_users (user_id, email, name, is_active)
SELECT
  id,
  'admubaid@gmail.com',
  'Admin Ubaid',
  true
FROM auth.users
WHERE email = 'admubaid@gmail.com'
ON CONFLICT (email) DO NOTHING;
```

## Verification

1. Open your application in the browser
2. You should see a login page
3. Enter the credentials:
   - Email: `admubaid@gmail.com`
   - Password: `aldira1623`
4. You should be logged in successfully

## Adding More Admins

Once you're logged in:

1. Navigate to **Admin Users** in the sidebar
2. Click **Add Admin**
3. Fill in the new admin details
4. Click **Add Admin**

The new admin will be created automatically with both auth user and admin entry.

## Troubleshooting

### "You are not authorized to access this application"

This means the user exists in `auth.users` but not in `admin_users` table. Make sure you've run the SQL query to insert the admin entry.

### "Invalid login credentials"

- Check that you've typed the email and password correctly
- Verify the user exists in Supabase Authentication dashboard
- Make sure the user's email is confirmed

### Can't see the login page

- Clear your browser cache
- Check browser console for errors
- Verify the Supabase environment variables are set correctly in `.env`

## Security Notes

- Change the default password after first login
- Keep your Supabase credentials secure
- Only create admin accounts for trusted users
- Regularly audit admin users and remove inactive accounts
