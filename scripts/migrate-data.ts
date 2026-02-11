/**
 * Data Migration Script
 * Migrates data from WaterTreatmentMR to VivantWater2 local storage format
 *
 * Run with: npx ts-node scripts/migrate-data.ts
 * Or copy the output JSON and load it in the browser console
 */

import * as fs from 'fs';
import * as path from 'path';

// Read source data files
const sourceDir = path.join(__dirname, '../../WaterTreatmentMR/src/data');

// Helper to read and parse TypeScript data files
function readTsDataFile(filename: string): string {
  const filePath = path.join(sourceDir, filename);
  return fs.readFileSync(filePath, 'utf-8');
}

// Extract array data from TypeScript export
function extractArrayData(content: string, variableName: string): any[] {
  // Find the array assignment
  const regex = new RegExp(`export const ${variableName}[^=]*=\\s*\\[`, 'g');
  const match = regex.exec(content);
  if (!match) return [];

  // Find the matching closing bracket
  let depth = 1;
  let start = match.index + match[0].length;
  let end = start;

  for (let i = start; i < content.length && depth > 0; i++) {
    if (content[i] === '[') depth++;
    if (content[i] === ']') depth--;
    end = i;
  }

  // Extract and clean the array content
  let arrayContent = content.substring(start, end);

  // Convert TypeScript to JSON-compatible format
  arrayContent = arrayContent
    // Remove comments
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    // Convert property shorthand
    .replace(/(\w+):/g, '"$1":')
    // Handle enum references
    .replace(/SupplierCategory\.(\w+)/g, (_, cat) => {
      const categories: Record<string, string> = {
        MEMBRANE: 'RO Membrane & Cartridge',
        PUMP: 'High-Pressure Pump & Components',
        CHEMICAL: 'Chemical & Consumables',
        SYSTEM: 'Full System & Turnkey Solutions',
        ELECTRICAL: 'Electrical & Automation',
        VALVE: 'Valves & Flow Control',
      };
      return `"${categories[cat] || cat}"`;
    })
    .replace(/CompanySize\.(\w+)/g, (_, size) => {
      const sizes: Record<string, string> = {
        SMALL: 'Small (1-50 employees)',
        MEDIUM: 'Medium (51-200 employees)',
        LARGE: 'Large (201-1000 employees)',
        ENTERPRISE: 'Enterprise (1000+ employees)',
      };
      return `"${sizes[size] || size}"`;
    })
    .replace(/ManufacturerCategory\.(\w+)/g, '"$1"')
    .replace(/AssetCategory\.(\w+)/g, '"$1"')
    .replace(/CriticalityLevel\.(\w+)/g, (_, level) => {
      const levels: Record<string, string> = {
        CRITICAL: 'Critical',
        HIGH: 'High',
        MEDIUM: 'Medium',
        LOW: 'Low',
      };
      return `"${levels[level] || level}"`;
    })
    .replace(/ValidationStatus\.(\w+)/g, '"$1"')
    .replace(/ConsumptionUnit\.(\w+)/g, '"$1"')
    // Remove trailing commas
    .replace(/,(\s*[}\]])/g, '$1')
    // Handle single quotes
    .replace(/'/g, '"')
    // Fix double quotes in strings
    .replace(/"([^"]*)""/g, '"$1\\"')
    // Handle undefined
    .replace(/undefined/g, 'null');

  try {
    return JSON.parse(`[${arrayContent}]`);
  } catch (e) {
    console.error('Failed to parse array data:', e);
    return [];
  }
}

// Transform supplier data to new format
function transformSupplier(old: any): any {
  return {
    id: old.id,
    name: old.name,
    name_zh: old.nameZh || null,
    category: old.category,
    province: old.province || null,
    city: old.city || null,
    address: old.address || null,
    coordinates: old.coordinates || null,
    company_size: old.companySize || null,
    description: old.description || null,
    specializations: old.specializations || [],
    products: old.products || [],
    certifications: old.certifications || [],
    website: old.website || null,
    email: old.email || null,
    phone: old.phone || null,
    export_capabilities: old.exportCapabilities || false,
    year_established: old.yearEstablished || null,
    key_clients: old.keyClients || [],
    production_capacity: old.productionCapacity || null,
    headquarters: old.headquarters || null,
    alternative_for: old.alternativeFor || [],
    logo_url: null,
    rating: null,
    is_verified: false,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

// Transform manufacturer data to new format
function transformManufacturer(old: any): any {
  return {
    id: old.id,
    name: old.name,
    country: old.country || null,
    category: old.category,
    website: old.website || null,
    catalog_url: old.catalogUrl || null,
    description: old.description || null,
    products: old.products || [],
    logo_url: old.logoUrl || null,
    headquarters: old.headquarters || null,
    founded_year: old.foundedYear || null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

// Transform asset data to new format
function transformAsset(old: any): any {
  return {
    id: old.id,
    tag_id: old.tagId,
    name: old.name,
    category: old.category,
    specs: {
      model: old.specs?.model || '',
      power: old.specs?.power || null,
      capacity: old.specs?.capacity || null,
      pressure: old.specs?.pressure || null,
      flow_rate: old.specs?.flowRate || null,
      dimensions: old.specs?.dimensions || null,
      material: old.specs?.material || null,
      voltage: old.specs?.voltage || null,
    },
    quantity: old.quantity || 1,
    location: old.location || null,
    original_manufacturer_id: old.originalManufacturerId || null,
    original_catalog_url: old.originalCatalogUrl || null,
    notes: old.notes || null,
    is_active: true,
    created_at: old.createdAt || new Date().toISOString(),
    updated_at: old.updatedAt || new Date().toISOString(),
  };
}

// Transform risk profile
function transformRiskProfile(old: any, assetId: string): any {
  if (!old.riskProfile) return null;
  const rp = old.riskProfile;
  return {
    id: `rp-${assetId}`,
    asset_id: assetId,
    criticality_level: rp.criticalityLevel,
    criticality_score: rp.criticalityScore || 5,
    lead_time_weeks: rp.leadTimeWeeks || null,
    lead_time_factor: rp.leadTimeFactor || null,
    downtime_impact_hours: rp.downtimeImpactHours || null,
    downtime_impact_score: rp.downtimeImpactScore || null,
    installation_time_hours: rp.installationTimeHours || null,
    risk_score: rp.riskScore || 50,
    has_validated_alternative: rp.hasValidatedAlternative || false,
    alternative_lead_time_weeks: rp.alternativeLeadTimeWeeks || null,
    spare_parts_on_site: rp.sparePartsOnSite || 0,
    safety_stock_recommended: rp.safetyStock?.recommended || null,
    safety_stock_current: rp.safetyStock?.current || null,
    safety_stock_reorder_point: rp.safetyStock?.reorderPoint || null,
    last_assessment_date: rp.lastAssessmentDate || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

// Transform consumable info
function transformConsumable(old: any, assetId: string): any {
  if (!old.consumable || !old.consumable.isConsumable) return null;
  const c = old.consumable;
  return {
    id: `cons-${assetId}`,
    asset_id: assetId,
    is_consumable: true,
    consumption_rate: c.consumptionRate || null,
    consumption_unit: c.consumptionUnit || null,
    current_stock: c.currentStock || 0,
    minimum_stock: c.minimumStock || null,
    maximum_stock: c.maximumStock || null,
    unit_cost_usd: c.unitCostUSD || null,
    last_purchase_date: c.lastPurchaseDate || null,
    last_purchase_price: c.lastPurchasePrice || null,
    expected_lifespan_days: c.expectedLifespanDays || null,
    replacement_schedule: c.replacementSchedule || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

// Transform alternative supplier links
function transformAlternativeLink(alt: any, assetId: string): any {
  return {
    id: `alt-${assetId}-${alt.supplierId}`,
    asset_id: assetId,
    supplier_id: alt.supplierId,
    product_model: alt.productModel || null,
    datasheet_url: alt.datasheetUrl || null,
    validation_status: alt.validationStatus || 'NOT_STARTED',
    price_estimate_usd: alt.priceEstimateUSD || null,
    lead_time_weeks: alt.leadTimeWeeks || null,
    notes: alt.notes || null,
    is_primary: alt.isPrimary || false,
    validated_by: null,
    validated_at: null,
    created_at: new Date().toISOString(),
    updated_at: alt.lastUpdated || new Date().toISOString(),
  };
}

// Main migration function
async function migrate() {
  console.log('Starting data migration...\n');

  try {
    // Read source files
    console.log('Reading source files...');
    const suppliersContent = readTsDataFile('suppliers.ts');
    const manufacturersContent = readTsDataFile('manufacturers.ts');
    const assetsContent = readTsDataFile('assets.ts');

    // Extract and transform data
    console.log('Extracting suppliers...');
    const rawSuppliers = extractArrayData(suppliersContent, 'suppliers');
    const suppliers = rawSuppliers.map(transformSupplier);
    console.log(`  Found ${suppliers.length} suppliers`);

    console.log('Extracting manufacturers...');
    const rawManufacturers = extractArrayData(manufacturersContent, 'manufacturers');
    const manufacturers = rawManufacturers.map(transformManufacturer);
    console.log(`  Found ${manufacturers.length} manufacturers`);

    console.log('Extracting assets...');
    const rawAssets = extractArrayData(assetsContent, 'assets');
    const assets = rawAssets.map(transformAsset);
    const riskProfiles = rawAssets.map(a => transformRiskProfile(a, a.id)).filter(Boolean);
    const consumables = rawAssets.map(a => transformConsumable(a, a.id)).filter(Boolean);
    const alternativeLinks = rawAssets.flatMap(a =>
      (a.alternatives || []).map((alt: any) => transformAlternativeLink(alt, a.id))
    );
    console.log(`  Found ${assets.length} assets`);
    console.log(`  Found ${riskProfiles.length} risk profiles`);
    console.log(`  Found ${consumables.length} consumables`);
    console.log(`  Found ${alternativeLinks.length} alternative links`);

    // Create output object
    const migrationData = {
      vw2_suppliers: JSON.stringify(suppliers),
      vw2_manufacturers: JSON.stringify(manufacturers),
      vw2_assets: JSON.stringify(assets),
      vw2_risk_profiles: JSON.stringify(riskProfiles),
      vw2_consumables: JSON.stringify(consumables),
      vw2_alternative_links: JSON.stringify(alternativeLinks),
      vw2_contacts: JSON.stringify([]),
      vw2_interactions: JSON.stringify([]),
      vw2_tasks: JSON.stringify([]),
      vw2_deals: JSON.stringify([]),
      vw2_notes: JSON.stringify([]),
    };

    // Write output file
    const outputPath = path.join(__dirname, '../migration-data.json');
    fs.writeFileSync(outputPath, JSON.stringify(migrationData, null, 2));
    console.log(`\nMigration data written to: ${outputPath}`);

    // Generate browser script
    const browserScript = `
// Run this in the browser console to load migrated data
const migrationData = ${JSON.stringify(migrationData)};
Object.entries(migrationData).forEach(([key, value]) => {
  localStorage.setItem(key, value);
  console.log('Loaded:', key);
});
console.log('Migration complete! Refresh the page.');
`;

    const scriptPath = path.join(__dirname, '../load-migration.js');
    fs.writeFileSync(scriptPath, browserScript);
    console.log(`Browser script written to: ${scriptPath}`);

    console.log('\n✅ Migration complete!');
    console.log('\nTo load data in the browser:');
    console.log('1. Open VivantWater2 in your browser');
    console.log('2. Open the browser console (F12)');
    console.log('3. Copy and paste the contents of load-migration.js');
    console.log('4. Refresh the page');

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
