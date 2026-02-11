/**
 * Seed Supabase Database
 * Loads all migration data from migrationData.ts into Supabase
 *
 * Usage:
 *   1. Add SUPABASE_SERVICE_ROLE_KEY to .env
 *   2. Run: npx tsx scripts/seed-supabase.ts
 *
 * Note: Requires schema.sql to be run in Supabase SQL Editor first!
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing environment variables:');
  console.error('  VITE_SUPABASE_URL:', supabaseUrl ? 'set' : 'MISSING');
  console.error('  SUPABASE_SERVICE_ROLE_KEY:', serviceRoleKey ? 'set' : 'MISSING');
  console.error('\nAdd SUPABASE_SERVICE_ROLE_KEY to your .env file');
  console.error('Get it from: Supabase Dashboard > Settings > API > service_role key');
  process.exit(1);
}

// Create Supabase client with service role key (bypasses RLS)
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Import migration data
import {
  manufacturers,
  suppliers,
  assets,
  riskProfiles,
  consumables,
  alternativeLinks,
} from '../src/lib/migrationData';

// Helper to clean data for Supabase (remove undefined, handle nulls)
function cleanForSupabase<T extends Record<string, unknown>>(obj: T): T {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  }
  return cleaned as T;
}

// Batch insert helper with error handling
async function batchInsert<T extends Record<string, unknown>>(
  tableName: string,
  data: T[],
  batchSize = 100
): Promise<number> {
  let inserted = 0;

  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize).map(cleanForSupabase);

    const { error } = await supabase.from(tableName).upsert(batch, {
      onConflict: 'id',
      ignoreDuplicates: false,
    });

    if (error) {
      console.error(`  Error inserting into ${tableName}:`, error.message);
      console.error(`  Failed batch starting at index ${i}`);
      // Continue with next batch
    } else {
      inserted += batch.length;
    }
  }

  return inserted;
}

async function seedDatabase() {
  console.log('========================================');
  console.log('VivantWater2 Supabase Database Seeding');
  console.log('========================================\n');
  console.log(`Supabase URL: ${supabaseUrl}\n`);

  // Test connection
  console.log('Testing connection...');
  const { data: testData, error: testError } = await supabase
    .from('suppliers')
    .select('count')
    .limit(1);

  if (testError) {
    console.error('Connection test failed:', testError.message);
    console.error('\nMake sure you have run schema.sql in Supabase SQL Editor first!');
    process.exit(1);
  }
  console.log('Connection successful!\n');

  // Check if data already exists
  const { count: supplierCount } = await supabase
    .from('suppliers')
    .select('*', { count: 'exact', head: true });

  if (supplierCount && supplierCount > 0) {
    console.log(`Database already has ${supplierCount} suppliers.`);
    console.log('Proceeding with upsert (existing records will be updated)...\n');
  }

  // Seed manufacturers first (referenced by assets)
  console.log('1. Seeding manufacturers...');
  const manufacturerCount = await batchInsert('manufacturers', manufacturers as Record<string, unknown>[]);
  console.log(`   Inserted/updated: ${manufacturerCount}/${manufacturers.length}\n`);

  // Seed suppliers (referenced by alternative_supplier_links)
  console.log('2. Seeding suppliers...');
  const supplierInsertCount = await batchInsert('suppliers', suppliers as Record<string, unknown>[]);
  console.log(`   Inserted/updated: ${supplierInsertCount}/${suppliers.length}\n`);

  // Seed assets (references manufacturers)
  console.log('3. Seeding assets...');
  const assetCount = await batchInsert('assets', assets as Record<string, unknown>[]);
  console.log(`   Inserted/updated: ${assetCount}/${assets.length}\n`);

  // Seed risk profiles (references assets)
  console.log('4. Seeding risk profiles...');
  const riskCount = await batchInsert('asset_risk_profiles', riskProfiles as Record<string, unknown>[]);
  console.log(`   Inserted/updated: ${riskCount}/${riskProfiles.length}\n`);

  // Seed consumables (references assets)
  console.log('5. Seeding consumables...');
  const consumableCount = await batchInsert('asset_consumables', consumables as Record<string, unknown>[]);
  console.log(`   Inserted/updated: ${consumableCount}/${consumables.length}\n`);

  // Seed alternative supplier links (references assets and suppliers)
  console.log('6. Seeding alternative supplier links...');
  const altLinkCount = await batchInsert('alternative_supplier_links', alternativeLinks as Record<string, unknown>[]);
  console.log(`   Inserted/updated: ${altLinkCount}/${alternativeLinks.length}\n`);

  // Summary
  console.log('========================================');
  console.log('Seeding Complete!');
  console.log('========================================');
  console.log(`  Manufacturers: ${manufacturerCount}`);
  console.log(`  Suppliers: ${supplierInsertCount}`);
  console.log(`  Assets: ${assetCount}`);
  console.log(`  Risk Profiles: ${riskCount}`);
  console.log(`  Consumables: ${consumableCount}`);
  console.log(`  Alternative Links: ${altLinkCount}`);
  console.log('\nYour VivantWater2 database is now populated!');
  console.log('Refresh your app to see the data.');
}

// Run the seeding
seedDatabase().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
