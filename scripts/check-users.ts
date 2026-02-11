import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://wfgxtzvnrtempzqwrsfi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmZ3h0enZucnRlbXB6cXdyc2ZpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTY0MDE1MCwiZXhwIjoyMDgxMjE2MTUwfQ.Gcdcmj_4qyHMtl6daq1OUrFPvIpjh5X_yNqig9F11io'
);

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
