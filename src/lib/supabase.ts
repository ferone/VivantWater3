import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if we're in demo mode or if Supabase is not configured
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true' || !supabaseUrl || !supabaseAnonKey;

// Create Supabase client (will be null in demo mode)
export const supabase = !isDemoMode
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// OAuth redirect URL helper for Google Sign-In
export const getOAuthRedirectUrl = (): string => {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/`;
};

// Allowed email domains and specific emails for Google OAuth
export const ALLOWED_EMAIL_DOMAIN = 'vivant.com.ph';
export const ADMIN_EMAIL = 'ferone@gmail.com';

// Validate if an email is allowed to sign in
export const isEmailAllowed = (email: string): boolean => {
  if (!email) return false;
  const emailLower = email.toLowerCase();
  const domain = emailLower.split('@')[1];
  return domain === ALLOWED_EMAIL_DOMAIN || emailLower === ADMIN_EMAIL;
};

// Check if email should be auto-assigned admin role
export const isAdminEmail = (email: string): boolean => {
  return email.toLowerCase() === ADMIN_EMAIL;
};

// Export for type inference
export type SupabaseClient = typeof supabase;
