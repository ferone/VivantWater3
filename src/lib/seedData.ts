/**
 * Seed Data for VivantWater2
 * Uses comprehensive migration data from WaterTreatmentMR
 */

import { collections, now } from './localDb';
import type { Supplier, Manufacturer, Asset, AssetRiskProfile, AssetConsumable, AlternativeSupplierLink } from '../types';
import {
  manufacturers as migratedManufacturers,
  suppliers as migratedSuppliers,
  assets as migratedAssets,
  riskProfiles as migratedRiskProfiles,
  consumables as migratedConsumables,
  alternativeLinks as migratedAlternativeLinks,
} from './migrationData';

// Check if data already exists
export function isDataSeeded(): boolean {
  return collections.suppliers.count() > 0;
}

// Helper to convert null to undefined for optional properties
function nullToUndefined<T>(value: T | null | undefined): T | undefined {
  return value === null ? undefined : value;
}

// Seed the database with migration data
export function seedDatabase(): void {
  if (isDataSeeded()) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database with migration data...');
  const timestamp = now();

  // Seed Manufacturers
  migratedManufacturers.forEach((m) => {
    const manufacturer: Manufacturer = {
      id: m.id!,
      name: m.name!,
      country: nullToUndefined(m.country),
      category: m.category!,
      website: nullToUndefined(m.website),
      catalog_url: nullToUndefined(m.catalog_url),
      description: nullToUndefined(m.description),
      products: m.products || [],
      logo_url: nullToUndefined(m.logo_url),
      headquarters: nullToUndefined(m.headquarters),
      founded_year: nullToUndefined(m.founded_year),
      is_active: m.is_active ?? true,
      created_at: m.created_at || timestamp,
      updated_at: m.updated_at || timestamp,
    };
    collections.manufacturers.createWithId(manufacturer);
  });
  console.log(`Seeded ${migratedManufacturers.length} manufacturers`);

  // Seed Suppliers
  migratedSuppliers.forEach((s) => {
    const supplier: Supplier = {
      id: s.id!,
      name: s.name!,
      name_zh: nullToUndefined(s.name_zh),
      category: s.category!,
      province: nullToUndefined(s.province),
      city: nullToUndefined(s.city),
      address: nullToUndefined(s.address),
      coordinates: nullToUndefined(s.coordinates),
      company_size: nullToUndefined(s.company_size),
      description: nullToUndefined(s.description),
      specializations: s.specializations || [],
      products: s.products || [],
      certifications: s.certifications || [],
      website: nullToUndefined(s.website),
      email: nullToUndefined(s.email),
      phone: nullToUndefined(s.phone),
      export_capabilities: s.export_capabilities ?? false,
      year_established: nullToUndefined(s.year_established),
      key_clients: s.key_clients || [],
      production_capacity: nullToUndefined(s.production_capacity),
      headquarters: nullToUndefined(s.headquarters),
      alternative_for: s.alternative_for || [],
      logo_url: nullToUndefined(s.logo_url),
      rating: nullToUndefined(s.rating),
      is_verified: s.is_verified ?? false,
      is_active: s.is_active ?? true,
      created_at: s.created_at || timestamp,
      updated_at: s.updated_at || timestamp,
    };
    collections.suppliers.createWithId(supplier);
  });
  console.log(`Seeded ${migratedSuppliers.length} suppliers`);

  // Seed Assets
  migratedAssets.forEach((a) => {
    const asset: Asset = {
      id: a.id!,
      tag_id: a.tag_id!,
      name: a.name!,
      category: a.category!,
      specs: a.specs || { model: '' },
      quantity: a.quantity ?? 1,
      location: nullToUndefined(a.location),
      original_manufacturer_id: nullToUndefined(a.original_manufacturer_id),
      original_catalog_url: nullToUndefined(a.original_catalog_url),
      notes: nullToUndefined(a.notes),
      is_active: a.is_active ?? true,
      created_at: a.created_at || timestamp,
      updated_at: a.updated_at || timestamp,
    };
    collections.assets.createWithId(asset);
  });
  console.log(`Seeded ${migratedAssets.length} assets`);

  // Seed Risk Profiles
  migratedRiskProfiles.forEach((rp) => {
    const riskProfile: AssetRiskProfile = {
      id: rp.id!,
      asset_id: rp.asset_id!,
      criticality_level: rp.criticality_level!,
      criticality_score: rp.criticality_score ?? 5,
      lead_time_weeks: nullToUndefined(rp.lead_time_weeks),
      lead_time_factor: nullToUndefined(rp.lead_time_factor),
      downtime_impact_hours: nullToUndefined(rp.downtime_impact_hours),
      downtime_impact_score: nullToUndefined(rp.downtime_impact_score),
      installation_time_hours: nullToUndefined(rp.installation_time_hours),
      risk_score: rp.risk_score ?? 50,
      has_validated_alternative: rp.has_validated_alternative ?? false,
      alternative_lead_time_weeks: nullToUndefined(rp.alternative_lead_time_weeks),
      spare_parts_on_site: rp.spare_parts_on_site ?? 0,
      safety_stock_recommended: nullToUndefined(rp.safety_stock_recommended),
      safety_stock_current: nullToUndefined(rp.safety_stock_current),
      safety_stock_reorder_point: nullToUndefined(rp.safety_stock_reorder_point),
      last_assessment_date: nullToUndefined(rp.last_assessment_date),
      created_at: rp.created_at || timestamp,
      updated_at: rp.updated_at || timestamp,
    };
    collections.riskProfiles.createWithId(riskProfile);
  });
  console.log(`Seeded ${migratedRiskProfiles.length} risk profiles`);

  // Seed Consumables
  migratedConsumables.forEach((c) => {
    const consumable: AssetConsumable = {
      id: c.id!,
      asset_id: c.asset_id!,
      is_consumable: c.is_consumable ?? true,
      consumption_rate: nullToUndefined(c.consumption_rate),
      consumption_unit: nullToUndefined(c.consumption_unit),
      current_stock: c.current_stock ?? 0,
      minimum_stock: nullToUndefined(c.minimum_stock),
      maximum_stock: nullToUndefined(c.maximum_stock),
      unit_cost_usd: nullToUndefined(c.unit_cost_usd),
      last_purchase_date: nullToUndefined(c.last_purchase_date),
      last_purchase_price: nullToUndefined(c.last_purchase_price),
      expected_lifespan_days: nullToUndefined(c.expected_lifespan_days),
      replacement_schedule: nullToUndefined(c.replacement_schedule),
      created_at: c.created_at || timestamp,
      updated_at: c.updated_at || timestamp,
    };
    collections.consumables.createWithId(consumable);
  });
  console.log(`Seeded ${migratedConsumables.length} consumables`);

  // Seed Alternative Supplier Links
  migratedAlternativeLinks.forEach((al) => {
    const altLink: AlternativeSupplierLink = {
      id: al.id!,
      asset_id: al.asset_id!,
      supplier_id: al.supplier_id!,
      product_model: nullToUndefined(al.product_model),
      datasheet_url: nullToUndefined(al.datasheet_url),
      validation_status: al.validation_status!,
      price_estimate_usd: nullToUndefined(al.price_estimate_usd),
      lead_time_weeks: nullToUndefined(al.lead_time_weeks),
      notes: nullToUndefined(al.notes),
      is_primary: al.is_primary ?? false,
      validated_by: nullToUndefined(al.validated_by),
      validated_at: nullToUndefined(al.validated_at),
      created_at: al.created_at || timestamp,
      updated_at: al.updated_at || timestamp,
    };
    collections.alternativeLinks.createWithId(altLink);
  });
  console.log(`Seeded ${migratedAlternativeLinks.length} alternative links`);

  console.log('Database seeding complete!');
}

// Auto-seed on import if in demo mode
export function autoSeed(): void {
  if (!isDataSeeded()) {
    seedDatabase();
  }
}
