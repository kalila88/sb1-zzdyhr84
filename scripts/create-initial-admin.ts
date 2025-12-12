import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const ADMIN_EMAIL = 'admubaid@gmail.com';
const ADMIN_PASSWORD = 'aldira1623';
const ADMIN_NAME = 'Admin Ubaid';

async function createInitialAdmin() {
  try {
    console.log('Creating initial admin user...');

    const { data: existingAdmin, error: checkError } = await supabase
      .from('admin_users')
      .select('email')
      .eq('email', ADMIN_EMAIL)
      .maybeSingle();

    if (existingAdmin) {
      console.log('Admin user already exists!');
      return;
    }

    const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
      user_metadata: {
        name: ADMIN_NAME,
      },
    });

    if (signUpError) {
      throw signUpError;
    }

    if (!authData.user) {
      throw new Error('Failed to create auth user');
    }

    console.log('Auth user created:', authData.user.id);

    const { error: insertError } = await supabase.from('admin_users').insert([
      {
        user_id: authData.user.id,
        email: ADMIN_EMAIL,
        name: ADMIN_NAME,
        is_active: true,
      },
    ]);

    if (insertError) {
      throw insertError;
    }

    console.log('✓ Initial admin user created successfully!');
    console.log(`Email: ${ADMIN_EMAIL}`);
    console.log(`Password: ${ADMIN_PASSWORD}`);
    console.log('You can now login to the dashboard.');
  } catch (error) {
    console.error('Error creating initial admin:', error);
    process.exit(1);
  }
}

createInitialAdmin();
