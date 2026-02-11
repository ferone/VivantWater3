import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://wfgxtzvnrtempzqwrsfi.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmZ3h0enZucnRlbXB6cXdyc2ZpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTY0MDE1MCwiZXhwIjoyMDgxMjE2MTUwfQ.Gcdcmj_4qyHMtl6daq1OUrFPvIpjh5X_yNqig9F11io'
);

async function check() {
  console.log('Checking data in Supabase...\n');

  const tables = [
    'suppliers',
    'manufacturers',
    'assets',
    'asset_risk_profiles',
    'asset_consumables',
    'alternative_supplier_links'
  ];

  for (const table of tables) {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.log(`${table}: ERROR - ${error.message}`);
    } else {
      console.log(`${table}: ${count} records`);
    }
  }

  // Show a sample supplier
  const { data: sample } = await supabase
    .from('suppliers')
    .select('id, name, category')
    .limit(3);

  console.log('\nSample suppliers:');
  sample?.forEach(s => console.log(`  - ${s.name} (${s.category})`));
}

check();
