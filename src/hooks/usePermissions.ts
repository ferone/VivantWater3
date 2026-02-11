import { useCallback } from 'react';
import { useAuth } from '../app/providers/AuthProvider';
import { type Permission, hasPermission, hasAnyPermission, hasAllPermissions } from '../lib/permissions';

/**
 * Hook for checking user permissions based on their role.
 *
 * @example
 * const { can, canAny } = usePermissions();
 *
 * // Check single permission
 * if (can('suppliers:create')) {
 *   // Show create button
 * }
 *
 * // Check any of multiple permissions
 * if (canAny(['suppliers:edit', 'suppliers:delete'])) {
 *   // Show action menu
 * }
 */
export function usePermissions() {
  const { user } = useAuth();

  /**
   * Check if the current user has a specific permission
   */
  const can = useCallback(
    (permission: Permission): boolean => {
      return hasPermission(user?.role, permission);
    },
    [user?.role]
  );

  /**
   * Check if the current user has any of the specified permissions
   */
  const canAny = useCallback(
    (permissions: Permission[]): boolean => {
      return hasAnyPermission(user?.role, permissions);
    },
    [user?.role]
  );

  /**
   * Check if the current user has all of the specified permissions
   */
  const canAll = useCallback(
    (permissions: Permission[]): boolean => {
      return hasAllPermissions(user?.role, permissions);
    },
    [user?.role]
  );

  return { can, canAny, canAll };
}

export type { Permission };
