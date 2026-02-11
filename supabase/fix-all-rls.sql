-- ============================================
-- FIX ALL RLS POLICIES FOR DATA TABLES
-- Run this in Supabase SQL Editor
-- ============================================

-- SUPPLIERS
DROP POLICY IF EXISTS "Allow authenticated read" ON suppliers;
DROP POLICY IF EXISTS "Allow authenticated write" ON suppliers;
CREATE POLICY "Authenticated users can read suppliers" ON suppliers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write suppliers" ON suppliers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update suppliers" ON suppliers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete suppliers" ON suppliers FOR DELETE TO authenticated USING (true);

-- MANUFACTURERS
DROP POLICY IF EXISTS "Allow authenticated read" ON manufacturers;
DROP POLICY IF EXISTS "Allow authenticated write" ON manufacturers;
CREATE POLICY "Authenticated users can read manufacturers" ON manufacturers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write manufacturers" ON manufacturers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update manufacturers" ON manufacturers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete manufacturers" ON manufacturers FOR DELETE TO authenticated USING (true);

-- ASSETS
DROP POLICY IF EXISTS "Allow authenticated read" ON assets;
DROP POLICY IF EXISTS "Allow authenticated write" ON assets;
CREATE POLICY "Authenticated users can read assets" ON assets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write assets" ON assets FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update assets" ON assets FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete assets" ON assets FOR DELETE TO authenticated USING (true);

-- ASSET RISK PROFILES
DROP POLICY IF EXISTS "Allow authenticated read" ON asset_risk_profiles;
DROP POLICY IF EXISTS "Allow authenticated write" ON asset_risk_profiles;
CREATE POLICY "Authenticated users can read risk_profiles" ON asset_risk_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write risk_profiles" ON asset_risk_profiles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update risk_profiles" ON asset_risk_profiles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete risk_profiles" ON asset_risk_profiles FOR DELETE TO authenticated USING (true);

-- ASSET CONSUMABLES
DROP POLICY IF EXISTS "Allow authenticated read" ON asset_consumables;
DROP POLICY IF EXISTS "Allow authenticated write" ON asset_consumables;
CREATE POLICY "Authenticated users can read consumables" ON asset_consumables FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write consumables" ON asset_consumables FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update consumables" ON asset_consumables FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete consumables" ON asset_consumables FOR DELETE TO authenticated USING (true);

-- ALTERNATIVE SUPPLIER LINKS
DROP POLICY IF EXISTS "Allow authenticated read" ON alternative_supplier_links;
DROP POLICY IF EXISTS "Allow authenticated write" ON alternative_supplier_links;
CREATE POLICY "Authenticated users can read alt_links" ON alternative_supplier_links FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write alt_links" ON alternative_supplier_links FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update alt_links" ON alternative_supplier_links FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete alt_links" ON alternative_supplier_links FOR DELETE TO authenticated USING (true);

-- CONTACTS
DROP POLICY IF EXISTS "Allow authenticated read" ON contacts;
DROP POLICY IF EXISTS "Allow authenticated write" ON contacts;
CREATE POLICY "Authenticated users can read contacts" ON contacts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write contacts" ON contacts FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update contacts" ON contacts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete contacts" ON contacts FOR DELETE TO authenticated USING (true);

-- INTERACTIONS
DROP POLICY IF EXISTS "Allow authenticated read" ON interactions;
DROP POLICY IF EXISTS "Allow authenticated write" ON interactions;
CREATE POLICY "Authenticated users can read interactions" ON interactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write interactions" ON interactions FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update interactions" ON interactions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete interactions" ON interactions FOR DELETE TO authenticated USING (true);

-- TASKS
DROP POLICY IF EXISTS "Allow authenticated read" ON tasks;
DROP POLICY IF EXISTS "Allow authenticated write" ON tasks;
CREATE POLICY "Authenticated users can read tasks" ON tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write tasks" ON tasks FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update tasks" ON tasks FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete tasks" ON tasks FOR DELETE TO authenticated USING (true);

-- DEALS
DROP POLICY IF EXISTS "Allow authenticated read" ON deals;
DROP POLICY IF EXISTS "Allow authenticated write" ON deals;
CREATE POLICY "Authenticated users can read deals" ON deals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write deals" ON deals FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update deals" ON deals FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete deals" ON deals FOR DELETE TO authenticated USING (true);

-- NOTES
DROP POLICY IF EXISTS "Allow authenticated read" ON notes;
DROP POLICY IF EXISTS "Allow authenticated write" ON notes;
CREATE POLICY "Authenticated users can read notes" ON notes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write notes" ON notes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update notes" ON notes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete notes" ON notes FOR DELETE TO authenticated USING (true);

-- DOCUMENTS
DROP POLICY IF EXISTS "Allow authenticated read" ON documents;
DROP POLICY IF EXISTS "Allow authenticated write" ON documents;
CREATE POLICY "Authenticated users can read documents" ON documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write documents" ON documents FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update documents" ON documents FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete documents" ON documents FOR DELETE TO authenticated USING (true);

-- PRICE LISTS
DROP POLICY IF EXISTS "Allow authenticated read" ON price_lists;
DROP POLICY IF EXISTS "Allow authenticated write" ON price_lists;
CREATE POLICY "Authenticated users can read price_lists" ON price_lists FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write price_lists" ON price_lists FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update price_lists" ON price_lists FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete price_lists" ON price_lists FOR DELETE TO authenticated USING (true);

-- PRICE ITEMS
DROP POLICY IF EXISTS "Allow authenticated read" ON price_items;
DROP POLICY IF EXISTS "Allow authenticated write" ON price_items;
CREATE POLICY "Authenticated users can read price_items" ON price_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write price_items" ON price_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update price_items" ON price_items FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete price_items" ON price_items FOR DELETE TO authenticated USING (true);

-- PRICE HISTORY
DROP POLICY IF EXISTS "Allow authenticated read" ON price_history;
DROP POLICY IF EXISTS "Allow authenticated write" ON price_history;
CREATE POLICY "Authenticated users can read price_history" ON price_history FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write price_history" ON price_history FOR INSERT TO authenticated WITH CHECK (true);

-- INVENTORY TRANSACTIONS
DROP POLICY IF EXISTS "Allow authenticated read" ON inventory_transactions;
DROP POLICY IF EXISTS "Allow authenticated write" ON inventory_transactions;
CREATE POLICY "Authenticated users can read inv_trans" ON inventory_transactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write inv_trans" ON inventory_transactions FOR INSERT TO authenticated WITH CHECK (true);

-- INVENTORY POLICIES
DROP POLICY IF EXISTS "Allow authenticated read" ON inventory_policies;
DROP POLICY IF EXISTS "Allow authenticated write" ON inventory_policies;
CREATE POLICY "Authenticated users can read inv_policies" ON inventory_policies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write inv_policies" ON inventory_policies FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update inv_policies" ON inventory_policies FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete inv_policies" ON inventory_policies FOR DELETE TO authenticated USING (true);

-- SUPPLIER DATASHEETS
DROP POLICY IF EXISTS "Allow authenticated read" ON supplier_datasheets;
DROP POLICY IF EXISTS "Allow authenticated write" ON supplier_datasheets;
CREATE POLICY "Authenticated users can read datasheets" ON supplier_datasheets FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write datasheets" ON supplier_datasheets FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update datasheets" ON supplier_datasheets FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete datasheets" ON supplier_datasheets FOR DELETE TO authenticated USING (true);

-- SUPPLIER PROFILES
DROP POLICY IF EXISTS "Allow authenticated read" ON supplier_profiles;
DROP POLICY IF EXISTS "Allow authenticated write" ON supplier_profiles;
CREATE POLICY "Authenticated users can read profiles" ON supplier_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can write profiles" ON supplier_profiles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update profiles" ON supplier_profiles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete profiles" ON supplier_profiles FOR DELETE TO authenticated USING (true);

-- AUDIT LOGS (read-only for most, insert for all)
DROP POLICY IF EXISTS "Allow authenticated read" ON audit_logs;
DROP POLICY IF EXISTS "Allow authenticated insert" ON audit_logs;
CREATE POLICY "Authenticated users can read audit_logs" ON audit_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert audit_logs" ON audit_logs FOR INSERT TO authenticated WITH CHECK (true);

SELECT 'All RLS policies fixed!' as result;
