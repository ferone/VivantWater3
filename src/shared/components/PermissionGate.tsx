import type { ReactNode } from 'react';
import { usePermissions, type Permission } from '../../hooks/usePermissions';

interface PermissionGateProps {
  /**
   * Permission(s) required to render children.
   * - Single permission: children rendered if user has that permission
   * - Array: children rendered if user has ANY of the permissions
   */
  permission: Permission | Permission[];
  /**
   * Optional fallback content to render when user lacks permission.
   * Defaults to null (nothing rendered).
   */
  fallback?: ReactNode;
  /**
   * Content to render when user has the required permission(s).
   */
  children: ReactNode;
  /**
   * If true, requires ALL permissions instead of ANY.
   * Only applies when permission is an array.
   */
  requireAll?: boolean;
}

/**
 * Conditionally renders children based on user permissions.
 *
 * @example
 * // Single permission
 * <PermissionGate permission="suppliers:create">
 *   <Button>Add Supplier</Button>
 * </PermissionGate>
 *
 * @example
 * // Multiple permissions (any)
 * <PermissionGate permission={['suppliers:edit', 'suppliers:delete']}>
 *   <ActionMenu />
 * </PermissionGate>
 *
 * @example
 * // With fallback
 * <PermissionGate
 *   permission="suppliers:delete"
 *   fallback={<Text c="dimmed">View only</Text>}
 * >
 *   <DeleteButton />
 * </PermissionGate>
 */
export function PermissionGate({
  permission,
  fallback = null,
  children,
  requireAll = false,
}: PermissionGateProps) {
  const { can, canAny, canAll } = usePermissions();

  let hasAccess: boolean;

  if (Array.isArray(permission)) {
    hasAccess = requireAll ? canAll(permission) : canAny(permission);
  } else {
    hasAccess = can(permission);
  }

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export default PermissionGate;
