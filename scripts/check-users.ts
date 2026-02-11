import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function check() {
  console.log('Checking Supabase users...\n');

  // Check public.users table
  const { data: users, error } = await supabase.from('users').select('*');
  console.log('Users in public.users table:', users?.length || 0);
  if (users && users.length > 0) {
    users.forEach(u => console.log(`  - ${u.email} (role: ${u.role})`));
  }
  if (error) console.log('Error fetching users:', error.message);

  // Check auth.users
  const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
  console.log('\nUsers in auth.users:', authData?.users?.length || 0);
  if (authData?.users && authData.users.length > 0) {
    authData.users.forEach(u => console.log(`  - ${u.email} (provider: ${u.app_metadata?.provider || 'email'})`));
  }
  if (authError) console.log('Error fetching auth users:', authError.message);
}

check();
