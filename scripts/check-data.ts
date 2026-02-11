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
