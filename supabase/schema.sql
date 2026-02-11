-- ============================================
-- VivantWater2 Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUM TYPES
-- ============================================

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'manager', 'editor', 'viewer');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE supplier_category AS ENUM (
    'RO Membrane & Cartridge',
    'High-Pressure Pump & Components',
    'Chemical & Consumables',
    'Full System & Turnkey Solutions',
    'Electrical & Automation',
    'Valves & Flow Control'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE company_size AS ENUM (
    'Small (1-50 employees)',
    'Medium (51-200 employees)',
    'Large (201-1000 employees)',
    'Enterprise (1000+ employees)'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE manufacturer_category AS ENUM (
    'PUMP', 'MEMBRANE', 'VFD', 'ERD', 'VALVE', 'ELECTRICAL', 'GENSET', 'FILTER', 'INSTRUMENTATION'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE asset_category AS ENUM (
    'INTAKE_PUMP', 'FILTRATE_PUMP', 'HIGH_PRESSURE_PUMP', 'BOOSTER_PUMP', 'PRODUCT_PUMP', 'DOSING_PUMP',
    'UF_MODULE', 'RO_MEMBRANE', 'FILTER_CARTRIDGE', 'SELF_CLEANING_FILTER', 'DISC_FILTER',
    'VFD', 'SWITCHGEAR', 'ERD', 'VALVE', 'AIR_SYSTEM', 'GENSET', 'CHEMICAL'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE criticality_level AS ENUM ('Critical', 'High', 'Medium', 'Low');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE validation_status AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'TESTING', 'APPROVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE consumption_unit AS ENUM ('PER_DAY', 'PER_WEEK', 'PER_MONTH', 'PER_YEAR', 'PER_CYCLE');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE document_type AS ENUM (
    'DATASHEET', 'CERTIFICATE', 'CATALOG', 'MANUAL', 'QUOTE', 'INVOICE', 'CONTRACT', 'REPORT', 'OTHER'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE interaction_type AS ENUM (
    'EMAIL', 'PHONE_CALL', 'VIDEO_CALL', 'MEETING', 'SITE_VISIT', 'TRADE_SHOW', 'SAMPLE_REQUEST', 'QUOTATION', 'OTHER'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE task_type AS ENUM (
    'FOLLOW_UP', 'SAMPLE_TEST', 'SITE_AUDIT', 'PRICE_NEGOTIATION', 'CONTRACT_REVIEW', 'VALIDATION', 'DOCUMENTATION', 'OTHER'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE task_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE task_status AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE deal_stage AS ENUM (
    'INQUIRY', 'QUALIFICATION', 'SAMPLE_TESTING', 'NEGOTIATION', 'CONTRACT', 'WON', 'LOST'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE inventory_transaction_type AS ENUM (
    'PURCHASE', 'CONSUMPTION', 'ADJUSTMENT', 'TRANSFER', 'RETURN', 'WRITE_OFF'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE inventory_policy_type AS ENUM (
    'REORDER_POINT', 'PERIODIC_REVIEW', 'JUST_IN_TIME', 'SAFETY_STOCK'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE audit_action AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'VIEW', 'EXPORT', 'LOGIN', 'LOGOUT');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================
-- USERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'viewer',
  avatar_url TEXT,
  department TEXT,
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================
-- USER PREFERENCES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preferences JSONB DEFAULT '{}',
  dashboard_layout JSONB,
  notification_settings JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- USER FAVORITES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS user_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_user_favorites_user ON user_favorites(user_id);

-- ============================================
-- MANUFACTURERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS manufacturers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT,
  category manufacturer_category NOT NULL,
  website TEXT,
  catalog_url TEXT,
  description TEXT,
  products TEXT[] DEFAULT '{}',
  logo_url TEXT,
  headquarters TEXT,
  founded_year INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_manufacturers_category ON manufacturers(category);

-- ============================================
-- SUPPLIERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_zh TEXT,
  category supplier_category NOT NULL,
  province TEXT,
  city TEXT,
  address TEXT,
  coordinates JSONB,
  company_size company_size,
  description TEXT,
  specializations TEXT[] DEFAULT '{}',
  products TEXT[] DEFAULT '{}',
  certifications TEXT[] DEFAULT '{}',
  website TEXT,
  email TEXT,
  phone TEXT,
  export_capabilities BOOLEAN DEFAULT false,
  year_established INTEGER,
  key_clients TEXT[] DEFAULT '{}',
  production_capacity TEXT,
  headquarters TEXT,
  alternative_for TEXT[] DEFAULT '{}',
  logo_url TEXT,
  rating NUMERIC(2,1),
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_suppliers_category ON suppliers(category);
CREATE INDEX IF NOT EXISTS idx_suppliers_province ON suppliers(province);
CREATE INDEX IF NOT EXISTS idx_suppliers_name ON suppliers(name);

-- ============================================
-- SUPPLIER DATASHEETS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS supplier_datasheets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  product_line TEXT NOT NULL,
  url TEXT NOT NULL,
  file_path TEXT,
  file_size_bytes INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_supplier_datasheets_supplier ON supplier_datasheets(supplier_id);

-- ============================================
-- SUPPLIER PROFILES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS supplier_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  content TEXT,
  content_html TEXT,
  version INTEGER DEFAULT 1,
  last_edited_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(supplier_id)
);

-- ============================================
-- ASSETS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  tag_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category asset_category NOT NULL,
  specs JSONB NOT NULL DEFAULT '{"model": ""}',
  quantity INTEGER DEFAULT 1,
  location TEXT,
  original_manufacturer_id TEXT REFERENCES manufacturers(id),
  original_catalog_url TEXT,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(category);
CREATE INDEX IF NOT EXISTS idx_assets_tag_id ON assets(tag_id);
CREATE INDEX IF NOT EXISTS idx_assets_manufacturer ON assets(original_manufacturer_id);

-- ============================================
-- ASSET RISK PROFILES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS asset_risk_profiles (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  criticality_level criticality_level NOT NULL,
  criticality_score INTEGER DEFAULT 5,
  lead_time_weeks INTEGER,
  lead_time_factor NUMERIC(3,1),
  downtime_impact_hours NUMERIC(10,2),
  downtime_impact_score INTEGER,
  installation_time_hours NUMERIC(10,2),
  risk_score INTEGER DEFAULT 50,
  has_validated_alternative BOOLEAN DEFAULT false,
  alternative_lead_time_weeks INTEGER,
  spare_parts_on_site INTEGER DEFAULT 0,
  safety_stock_recommended INTEGER,
  safety_stock_current INTEGER,
  safety_stock_reorder_point INTEGER,
  last_assessment_date DATE,
  assessed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(asset_id)
);

CREATE INDEX IF NOT EXISTS idx_risk_profiles_asset ON asset_risk_profiles(asset_id);
CREATE INDEX IF NOT EXISTS idx_risk_profiles_criticality ON asset_risk_profiles(criticality_level);

-- ============================================
-- ASSET CONSUMABLES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS asset_consumables (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  is_consumable BOOLEAN DEFAULT true,
  consumption_rate NUMERIC(10,2),
  consumption_unit consumption_unit,
  current_stock INTEGER DEFAULT 0,
  minimum_stock INTEGER,
  maximum_stock INTEGER,
  unit_cost_usd NUMERIC(12,2),
  last_purchase_date DATE,
  last_purchase_price NUMERIC(12,2),
  expected_lifespan_days INTEGER,
  replacement_schedule TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(asset_id)
);

CREATE INDEX IF NOT EXISTS idx_consumables_asset ON asset_consumables(asset_id);

-- ============================================
-- ALTERNATIVE SUPPLIER LINKS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS alternative_supplier_links (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  product_model TEXT,
  datasheet_url TEXT,
  validation_status validation_status NOT NULL DEFAULT 'NOT_STARTED',
  price_estimate_usd NUMERIC(12,2),
  lead_time_weeks INTEGER,
  notes TEXT,
  is_primary BOOLEAN DEFAULT false,
  validated_by UUID REFERENCES users(id),
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alt_links_asset ON alternative_supplier_links(asset_id);
CREATE INDEX IF NOT EXISTS idx_alt_links_supplier ON alternative_supplier_links(supplier_id);
CREATE INDEX IF NOT EXISTS idx_alt_links_status ON alternative_supplier_links(validation_status);

-- ============================================
-- CONTACTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT,
  title TEXT,
  department TEXT,
  email TEXT,
  phone TEXT,
  mobile TEXT,
  wechat TEXT,
  linkedin_url TEXT,
  is_primary BOOLEAN DEFAULT false,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contacts_supplier ON contacts(supplier_id);

-- ============================================
-- INTERACTIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES contacts(id),
  interaction_type interaction_type NOT NULL,
  subject TEXT,
  description TEXT,
  interaction_date TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER,
  outcome TEXT,
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interactions_supplier ON interactions(supplier_id);
CREATE INDEX IF NOT EXISTS idx_interactions_date ON interactions(interaction_date);

-- ============================================
-- TASKS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  task_type task_type NOT NULL,
  priority task_priority NOT NULL DEFAULT 'MEDIUM',
  status task_status NOT NULL DEFAULT 'PENDING',
  due_date DATE,
  supplier_id TEXT REFERENCES suppliers(id) ON DELETE SET NULL,
  asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES contacts(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON tasks(assigned_to);

-- ============================================
-- DEALS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  stage deal_stage NOT NULL DEFAULT 'INQUIRY',
  value_usd NUMERIC(15,2),
  probability INTEGER,
  expected_close_date DATE,
  actual_close_date DATE,
  products TEXT[] DEFAULT '{}',
  notes TEXT,
  lost_reason TEXT,
  owner_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deals_supplier ON deals(supplier_id);
CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);

-- ============================================
-- NOTES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_entity ON notes(entity_type, entity_id);

-- ============================================
-- DOCUMENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  document_type document_type NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT,
  file_size_bytes INTEGER,
  mime_type TEXT,
  entity_type TEXT,
  entity_id TEXT,
  version INTEGER DEFAULT 1,
  is_current BOOLEAN DEFAULT true,
  tags TEXT[] DEFAULT '{}',
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_entity ON documents(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(document_type);

-- ============================================
-- PRICE LISTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS price_lists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  effective_date DATE NOT NULL,
  expiry_date DATE,
  currency TEXT DEFAULT 'USD',
  notes TEXT,
  file_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_lists_supplier ON price_lists(supplier_id);

-- ============================================
-- PRICE ITEMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS price_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  price_list_id UUID NOT NULL REFERENCES price_lists(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  product_model TEXT,
  unit_price NUMERIC(12,2) NOT NULL,
  unit TEXT,
  moq INTEGER,
  lead_time_days INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_items_list ON price_items(price_list_id);

-- ============================================
-- PRICE HISTORY TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS price_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplier_id TEXT NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  product_model TEXT,
  old_price NUMERIC(12,2),
  new_price NUMERIC(12,2),
  change_percentage NUMERIC(6,2),
  effective_date DATE,
  recorded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_history_supplier ON price_history(supplier_id);

-- ============================================
-- INVENTORY TRANSACTIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS inventory_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  transaction_type inventory_transaction_type NOT NULL,
  quantity INTEGER NOT NULL,
  unit_cost NUMERIC(12,2),
  total_cost NUMERIC(12,2),
  reference_number TEXT,
  supplier_id TEXT REFERENCES suppliers(id),
  notes TEXT,
  transaction_date TIMESTAMPTZ NOT NULL,
  recorded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inv_trans_asset ON inventory_transactions(asset_id);
CREATE INDEX IF NOT EXISTS idx_inv_trans_date ON inventory_transactions(transaction_date);

-- ============================================
-- INVENTORY POLICIES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS inventory_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  policy_type inventory_policy_type NOT NULL,
  reorder_point INTEGER,
  reorder_quantity INTEGER,
  safety_stock INTEGER,
  lead_time_days INTEGER,
  review_period_days INTEGER,
  target_stock_level INTEGER,
  maximum_stock INTEGER,
  notes TEXT,
  last_review_date DATE,
  next_review_date DATE,
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(asset_id)
);

-- ============================================
-- AUDIT LOGS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action audit_action NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- ============================================
-- AUTO-UPDATE TIMESTAMPS TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN
    SELECT table_name
    FROM information_schema.columns
    WHERE column_name = 'updated_at'
    AND table_schema = 'public'
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS update_%s_updated_at ON %s', t, t);
    EXECUTE format('
      CREATE TRIGGER update_%s_updated_at
      BEFORE UPDATE ON %s
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column()
    ', t, t);
  END LOOP;
END $$;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE manufacturers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_datasheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_risk_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_consumables ENABLE ROW LEVEL SECURITY;
ALTER TABLE alternative_supplier_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all data
CREATE POLICY "Allow authenticated read" ON users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON user_preferences FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON user_favorites FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON manufacturers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON suppliers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON supplier_datasheets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON supplier_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON assets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON asset_risk_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON asset_consumables FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON alternative_supplier_links FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON contacts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON interactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON deals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON notes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON price_lists FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON price_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON price_history FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON inventory_transactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON inventory_policies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated read" ON audit_logs FOR SELECT TO authenticated USING (true);

-- Allow authenticated users to insert/update/delete (app handles role-based restrictions)
CREATE POLICY "Allow authenticated write" ON manufacturers FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON suppliers FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON supplier_datasheets FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON supplier_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON assets FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON asset_risk_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON asset_consumables FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON alternative_supplier_links FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON contacts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON interactions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON tasks FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON deals FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON notes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON documents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON price_lists FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON price_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON price_history FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON inventory_transactions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated write" ON inventory_policies FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Users can only manage their own preferences and favorites
CREATE POLICY "Users manage own preferences" ON user_preferences FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users manage own favorites" ON user_favorites FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Only admins can manage users
CREATE POLICY "Admins manage users" ON users FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Audit logs are insert-only for authenticated users
CREATE POLICY "Allow authenticated insert" ON audit_logs FOR INSERT TO authenticated WITH CHECK (true);

-- ============================================
-- GOOGLE OAUTH TRIGGER (from .env instructions)
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_google_user()
RETURNS TRIGGER AS $$
DECLARE
  email_domain TEXT;
  user_email TEXT;
  assigned_role TEXT;
  user_name TEXT;
BEGIN
  user_email := NEW.raw_user_meta_data->>'email';
  user_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'User');
  email_domain := split_part(user_email, '@', 2);

  -- Validate: only @vivant.com.ph or ferone@gmail.com
  IF email_domain != 'vivant.com.ph' AND user_email != 'ferone@gmail.com' THEN
    RAISE EXCEPTION 'Unauthorized email domain';
  END IF;

  -- Auto-assign ADMIN to ferone@gmail.com, VIEWER to others
  IF user_email = 'ferone@gmail.com' THEN
    assigned_role := 'admin';
  ELSE
    assigned_role := 'viewer';
  END IF;

  -- Create/update user record
  INSERT INTO public.users (id, email, full_name, role, is_active, last_login_at, created_at, updated_at)
  VALUES (NEW.id, user_email, user_name, assigned_role::user_role, true, NOW(), NOW(), NOW())
  ON CONFLICT (id) DO UPDATE SET last_login_at = NOW(), updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  WHEN (NEW.raw_app_meta_data->>'provider' = 'google')
  EXECUTE FUNCTION public.handle_new_google_user();

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Allow service role full access (for seeding)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
