import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '../../types';
import { UserRole } from '../../types';
import { authApi } from '../../lib/api';
import { autoSeed } from '../../lib/seedData';
import { isDemoMode, supabase } from '../../lib/supabase';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  // RBAC helpers
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  isAdmin: boolean;
  canEdit: boolean;
  canManage: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const initRef = useRef(false);

  // Check for existing session on mount and handle OAuth callback
  useEffect(() => {
    // Prevent double initialization in StrictMode
    if (initRef.current) return;
    initRef.current = true;

    // Seed demo data if in demo mode
    if (isDemoMode) {
      autoSeed();
    }

    const checkAuth = async () => {
      try {
        // Check for OAuth callback (URL contains access_token or error)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const hasOAuthError = hashParams.has('error');
        const hasAccessToken = hashParams.has('access_token');

        if (!isDemoMode && hasOAuthError) {
          // Handle OAuth error
          const errorDescription = hashParams.get('error_description') || 'OAuth authentication failed';
          setOauthError(errorDescription);
          // Clear the hash
          window.history.replaceState(null, '', window.location.pathname);
          setIsLoading(false);
          return;
        }

        if (!isDemoMode && hasAccessToken) {
          // Wait a moment for Supabase to process the session from URL
          await new Promise(resolve => setTimeout(resolve, 100));

          // Handle successful OAuth callback
          try {
            const userData = await authApi.handleOAuthCallback();
            if (userData) {
              setUser(userData);
            } else {
              setOauthError('Failed to get user data after login');
            }
            // Clear the hash from URL
            window.history.replaceState(null, '', window.location.pathname);
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'OAuth authentication failed';
            setOauthError(errorMessage);
            console.error('OAuth callback error:', error);
          }
        } else {
          // Normal session check
          const currentUser = await authApi.getCurrentUser();
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Subscribe to auth state changes for Supabase mode
    if (!isDemoMode && supabase) {
      const supabaseClient = supabase; // Capture for closure
      const { data: { subscription } } = supabaseClient.auth.onAuthStateChange(
        async (event, session) => {
          // Skip INITIAL_SESSION as we handle it in checkAuth
          if (event === 'INITIAL_SESSION') return;

          if (event === 'SIGNED_IN' && session) {
            try {
              // First try to get existing user
              let { data: userData, error } = await supabaseClient
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

              // If user not found, create them
              if (error && error.code === 'PGRST116') {
                const email = session.user.email || '';
                const fullName = session.user.user_metadata?.full_name ||
                                 session.user.user_metadata?.name ||
                                 email.split('@')[0];
                const role = email.toLowerCase() === 'ferone@gmail.com' ? 'admin' : 'viewer';

                const { data: newUser, error: createError } = await supabaseClient
                  .from('users')
                  .insert({
                    id: session.user.id,
                    email: email,
                    full_name: fullName,
                    role: role,
                    is_active: true,
                    last_login_at: new Date().toISOString(),
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                  })
                  .select()
                  .single();

                if (createError) {
                  console.error('Failed to create user:', createError);
                } else {
                  userData = newUser;
                }
              } else if (error) {
                console.error('Failed to fetch user data:', error);
              }

              if (userData) {
                setUser(userData);
                setIsLoading(false);
              }
            } catch (error) {
              console.error('Failed to handle SIGNED_IN event:', error);
            }
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
            queryClient.clear();
          } else if (event === 'TOKEN_REFRESHED' && session) {
            // Session was refreshed, fetch user data if needed
            const { data: userData } = await supabaseClient
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();
            if (userData) setUser(userData);
          }
        }
      );

      return () => subscription.unsubscribe();
    }
  }, [queryClient]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setOauthError(null);
    try {
      const loggedInUser = await authApi.login(email, password);
      if (loggedInUser) {
        setUser(loggedInUser);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (isDemoMode) {
      throw new Error('Google login is not available in demo mode. Use email/password instead.');
    }
    setOauthError(null);
    await authApi.loginWithGoogle();
    // Redirect will happen automatically, user state updated via onAuthStateChange or callback
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
      setUser(null);
      setOauthError(null);
      // Clear all queries on logout
      queryClient.clear();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [queryClient]);

  // RBAC helper functions
  const hasRole = useCallback((roles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role);
  }, [user]);

  const isAdmin = user?.role === UserRole.ADMIN;
  const canEdit = hasRole([UserRole.ADMIN, UserRole.MANAGER, UserRole.EDITOR]);
  const canManage = hasRole([UserRole.ADMIN, UserRole.MANAGER]);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    loginWithGoogle,
    logout,
    // RBAC helpers
    hasRole,
    isAdmin,
    canEdit,
    canManage,
  };

  // If there's an OAuth error, we need to expose it somehow
  // We'll add it to the context so LoginPage can display it
  if (oauthError) {
    (value as AuthContextType & { oauthError?: string }).oauthError = oauthError;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context as AuthContextType & { oauthError?: string };
}

// HOC for protected routes
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
      return null; // Or a loading spinner
    }

    if (!isAuthenticated) {
      return null; // Router will handle redirect
    }

    return <Component {...props} />;
  };
}
