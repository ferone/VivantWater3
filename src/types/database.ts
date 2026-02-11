// ============================================
// DATABASE TYPES - Maps to Supabase tables
// ============================================

import type {
  UserRole,
  SupplierCategory,
  CompanySize,
  ManufacturerCategory,
  AssetCategory,
  CriticalityLevel,
  ValidationStatus,
  ConsumptionUnit,
  DocumentType,
  InteractionType,
  TaskType,
  TaskPriority,
  TaskStatus,
  DealStage,
  InventoryTransactionType,
  InventoryPolicyType,
  AuditAction,
} from './enums';

// ============================================
// BASE TYPES
// ============================================

export interface Timestamps {
  created_at: string;
  updated_at: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

// ============================================
// USER & AUTH
// ============================================

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  department?: string;
  phone?: string;
  is_active: boolean;
  last_login_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  preferences: Record<string, unknown>;
  dashboard_layout?: Record<string, unknown>;
  notification_settings?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ============================================
// SUPPLIERS
// ============================================

export interface Supplier {
  id: string;
  name: string;
  name_zh?: string;
  category: SupplierCategory;
  province?: string;
  city?: string;
  address?: string;
  coordinates?: Coordinates;
  company_size?: CompanySize;
  description?: string;
  specializations: string[];
  products: string[];
  certifications: string[];
  website?: string;
  email?: string;
  phone?: string;
  export_capabilities: boolean;
  year_established?: number;
  key_clients: string[];
  production_capacity?: string;
  headquarters?: string;
  alternative_for: string[];
  logo_url?: string;
  rating?: number;
  is_verified: boolean;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SupplierDatasheet {
  id: string;
  supplier_id: string;
  product_line: string;
  url: string;
  file_path?: string;
  file_size_bytes?: number;
  created_at: string;
}

export interface SupplierProfile {
  id: string;
  supplier_id: string;
  content?: string;
  content_html?: string;
  version: number;
  last_edited_by?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// MANUFACTURERS
// ============================================

export interface Manufacturer {
  id: string;
  name: string;
  country?: string;
  category: ManufacturerCategory;
  website?: string;
  catalog_url?: string;
  description?: string;
  products: string[];
  logo_url?: string;
  headquarters?: string;
  founded_year?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================
// ASSETS
// ============================================

export interface AssetSpecs {
  model: string;
  power?: string;
  capacity?: string;
  pressure?: string;
  flow_rate?: string;
  dimensions?: string;
  material?: string;
  voltage?: string;
  [key: string]: string | undefined;
}

export interface Asset {
  id: string;
  tag_id: string;
  name: string;
  category: AssetCategory;
  specs: AssetSpecs;
  quantity: number;
  location?: string;
  original_manufacturer_id?: string;
  original_catalog_url?: string;
  notes?: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  original_manufacturer?: Manufacturer;
  risk_profile?: AssetRiskProfile;
  consumable?: AssetConsumable;
  alternatives?: AlternativeSupplierLink[];
}

export interface AssetRiskProfile {
  id: string;
  asset_id: string;
  criticality_level: CriticalityLevel;
  criticality_score: number;
  lead_time_weeks?: number;
  lead_time_factor?: number;
  downtime_impact_hours?: number;
  downtime_impact_score?: number;
  installation_time_hours?: number;
  risk_score: number;
  has_validated_alternative: boolean;
  alternative_lead_time_weeks?: number;
  spare_parts_on_site: number;
  safety_stock_recommended?: number;
  safety_stock_current?: number;
  safety_stock_reorder_point?: number;
  last_assessment_date?: string;
  assessed_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AssetConsumable {
  id: string;
  asset_id: string;
  is_consumable: boolean;
  consumption_rate?: number;
  consumption_unit?: ConsumptionUnit;
  current_stock: number;
  minimum_stock?: number;
  maximum_stock?: number;
  unit_cost_usd?: number;
  last_purchase_date?: string;
  last_purchase_price?: number;
  expected_lifespan_days?: number;
  replacement_schedule?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// ALTERNATIVE SUPPLIER LINKS
// ============================================

export interface AlternativeSupplierLink {
  id: string;
  asset_id: string;
  supplier_id: string;
  product_model?: string;
  datasheet_url?: string;
  validation_status: ValidationStatus;
  price_estimate_usd?: number;
  lead_time_weeks?: number;
  notes?: string;
  is_primary: boolean;
  validated_by?: string;
  validated_at?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  supplier?: Supplier;
  asset?: Asset;
}

// ============================================
// PRICE MANAGEMENT
// ============================================

export interface PriceList {
  id: string;
  supplier_id: string;
  name: string;
  effective_date: string;
  expiry_date?: string;
  currency: string;
  notes?: string;
  file_url?: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  supplier?: Supplier;
  items?: PriceItem[];
}

export interface PriceItem {
  id: string;
  price_list_id: string;
  product_name: string;
  product_model?: string;
  unit_price: number;
  unit?: string;
  moq?: number;
  lead_time_days?: number;
  notes?: string;
  created_at: string;
}

export interface PriceHistory {
  id: string;
  supplier_id: string;
  product_model?: string;
  old_price?: number;
  new_price?: number;
  change_percentage?: number;
  effective_date?: string;
  recorded_by?: string;
  created_at: string;
}

// ============================================
// DOCUMENTS
// ============================================

export interface Document {
  id: string;
  title: string;
  description?: string;
  document_type: DocumentType;
  file_url: string;
  file_name?: string;
  file_size_bytes?: number;
  mime_type?: string;
  entity_type?: string;
  entity_id?: string;
  version: number;
  is_current: boolean;
  tags: string[];
  uploaded_by?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// CRM - CONTACTS
// ============================================

export interface Contact {
  id: string;
  supplier_id: string;
  first_name: string;
  last_name?: string;
  title?: string;
  department?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  wechat?: string;
  linkedin_url?: string;
  is_primary: boolean;
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined data
  supplier?: Supplier;
}

// ============================================
// CRM - INTERACTIONS
// ============================================

export interface Interaction {
  id: string;
  supplier_id: string;
  contact_id?: string;
  interaction_type: InteractionType;
  subject?: string;
  description?: string;
  interaction_date: string;
  duration_minutes?: number;
  outcome?: string;
  follow_up_required: boolean;
  follow_up_date?: string;
  created_by?: string;
  created_at: string;
  // Joined data
  supplier?: Supplier;
  contact?: Contact;
  created_by_user?: User;
}

// ============================================
// CRM - TASKS
// ============================================

export interface Task {
  id: string;
  title: string;
  description?: string;
  task_type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  due_date?: string;
  supplier_id?: string;
  asset_id?: string;
  contact_id?: string;
  assigned_to?: string;
  created_by?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  supplier?: Supplier;
  asset?: Asset;
  contact?: Contact;
  assigned_to_user?: User;
  created_by_user?: User;
}

// ============================================
// CRM - DEALS
// ============================================

export interface Deal {
  id: string;
  supplier_id: string;
  title: string;
  description?: string;
  stage: DealStage;
  value_usd?: number;
  probability?: number;
  expected_close_date?: string;
  actual_close_date?: string;
  products: string[];
  notes?: string;
  lost_reason?: string;
  owner_id?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  supplier?: Supplier;
  owner?: User;
}

// ============================================
// NOTES
// ============================================

export interface Note {
  id: string;
  content: string;
  entity_type: string;
  entity_id: string;
  is_pinned: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  created_by_user?: User;
}

// ============================================
// INVENTORY
// ============================================

export interface InventoryTransaction {
  id: string;
  asset_id: string;
  transaction_type: InventoryTransactionType;
  quantity: number;
  unit_cost?: number;
  total_cost?: number;
  reference_number?: string;
  supplier_id?: string;
  notes?: string;
  transaction_date: string;
  recorded_by?: string;
  created_at: string;
  // Joined data
  asset?: Asset;
  supplier?: Supplier;
  recorded_by_user?: User;
}

export interface InventoryPolicy {
  id: string;
  asset_id: string;
  policy_type: InventoryPolicyType;
  reorder_point?: number;
  reorder_quantity?: number;
  safety_stock?: number;
  lead_time_days?: number;
  review_period_days?: number;
  target_stock_level?: number;
  maximum_stock?: number;
  notes?: string;
  last_review_date?: string;
  next_review_date?: string;
  reviewed_by?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// AUDIT LOG
// ============================================

export interface AuditLog {
  id: string;
  user_id?: string;
  action: AuditAction;
  entity_type: string;
  entity_id?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  // Joined data
  user?: User;
}

// ============================================
// FAVORITES
// ============================================

export interface UserFavorite {
  id: string;
  user_id: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}
