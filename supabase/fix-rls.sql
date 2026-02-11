-- ============================================
-- FIX RLS POLICIES FOR USERS TABLE
-- Run this in Supabase SQL Editor
-- ============================================

-- Drop the problematic policy that causes recursion
DROP POLICY IF EXISTS "Admins manage users" ON users;
DROP POLICY IF EXISTS "Allow authenticated read" ON users;

-- Create proper policies for users table

-- 1. Allow all authenticated users to READ the users table
CREATE POLICY "Users can read all users" ON users
  FOR SELECT TO authenticated
  USING (true);

-- 2. Allow users to update their own record (for last_login_at, etc.)
CREATE POLICY "Users can update own record" ON users
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 3. Allow INSERT for new users (first login creates their record)
--    Use SECURITY DEFINER function to avoid recursion
CREATE POLICY "Allow user creation" ON users
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- 4. Only admins can delete users (checked via auth.jwt())
CREATE POLICY "Admins can delete users" ON users
  FOR DELETE TO authenticated
  USING (
    (auth.jwt() ->> 'email') = 'ferone@gmail.com'
    OR EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND au.raw_user_meta_data ->> 'role' = 'admin'
    )
  );

-- Also fix the user_preferences and user_favorites policies
DROP POLICY IF EXISTS "Users manage own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users manage own favorites" ON user_favorites;

CREATE POLICY "Users manage own preferences" ON user_preferences
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users manage own favorites" ON user_favorites
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
