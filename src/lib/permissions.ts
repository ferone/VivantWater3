// ============================================
// RBAC PERMISSION DEFINITIONS
// ============================================

import { UserRole } from '../types';

// Permission types for all features
export type Permission =
  // Suppliers
  | 'suppliers:view'
  | 'suppliers:create'
  | 'suppliers:edit'
  | 'suppliers:delete'
  // Assets
  | 'assets:view'
  | 'assets:create'
  | 'assets:edit'
  | 'assets:delete'
  // Manufacturers
  | 'manufacturers:view'
  | 'manufacturers:create'
  | 'manufacturers:edit'
  | 'manufacturers:delete'
  // Tasks (CRM)
  | 'tasks:view'
  | 'tasks:create'
  | 'tasks:edit'
  | 'tasks:delete'
  // Deals (CRM)
  | 'deals:view'
  | 'deals:create'
  | 'deals:edit'
  | 'deals:delete'
  // Contacts (CRM)
  | 'contacts:view'
  | 'contacts:create'
  | 'contacts:edit'
  | 'contacts:delete'
  // Inventory
  | 'inventory:view'
  | 'inventory:create'
  | 'inventory:edit'
  | 'inventory:delete'
  // Documents
  | 'documents:view'
  | 'documents:create'
  | 'documents:edit'
  | 'documents:delete'
  // Prices
  | 'prices:view'
  | 'prices:create'
  | 'prices:edit'
  | 'prices:delete'
  // Validation
  | 'validation:view'
  | 'validation:approve'
  | 'validation:reject'
  // Users (Admin only)
  | 'users:view'
  | 'users:manage'
  // Settings
  | 'settings:view'
  | 'settings:edit'
  // Reports
  | 'reports:view'
  | 'reports:export';

// Role-Permission mapping
export const rolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    // Full access to everything
    'suppliers:view', 'suppliers:create', 'suppliers:edit', 'suppliers:delete',
    'assets:view', 'assets:create', 'assets:edit', 'assets:delete',
    'manufacturers:view', 'manufacturers:create', 'manufacturers:edit', 'manufacturers:delete',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:delete',
    'deals:view', 'deals:create', 'deals:edit', 'deals:delete',
    'contacts:view', 'contacts:create', 'contacts:edit', 'contacts:delete',
    'inventory:view', 'inventory:create', 'inventory:edit', 'inventory:delete',
    'documents:view', 'documents:create', 'documents:edit', 'documents:delete',
    'prices:view', 'prices:create', 'prices:edit', 'prices:delete',
    'validation:view', 'validation:approve', 'validation:reject',
    'users:view', 'users:manage',
    'settings:view', 'settings:edit',
    'reports:view', 'reports:export',
  ],
  [UserRole.MANAGER]: [
    // Can do most things except user management and some deletions
    'suppliers:view', 'suppliers:create', 'suppliers:edit',
    'assets:view', 'assets:create', 'assets:edit',
    'manufacturers:view', 'manufacturers:create', 'manufacturers:edit',
    'tasks:view', 'tasks:create', 'tasks:edit', 'tasks:delete',
    'deals:view', 'deals:create', 'deals:edit',
    'contacts:view', 'contacts:create', 'contacts:edit', 'contacts:delete',
    'inventory:view', 'inventory:create', 'inventory:edit',
    'documents:view', 'documents:create', 'documents:edit',
    'prices:view', 'prices:create', 'prices:edit',
    'validation:view', 'validation:approve', 'validation:reject',
    'users:view',
    'settings:view',
    'reports:view', 'reports:export',
  ],
  [UserRole.EDITOR]: [
    // Can create and edit but not delete
    'suppliers:view', 'suppliers:create', 'suppliers:edit',
    'assets:view', 'assets:create', 'assets:edit',
    'manufacturers:view', 'manufacturers:create', 'manufacturers:edit',
    'tasks:view', 'tasks:create', 'tasks:edit',
    'deals:view', 'deals:create', 'deals:edit',
    'contacts:view', 'contacts:create', 'contacts:edit',
    'inventory:view', 'inventory:create', 'inventory:edit',
    'documents:view', 'documents:create', 'documents:edit',
    'prices:view', 'prices:create', 'prices:edit',
    'validation:view',
    'settings:view',
    'reports:view', 'reports:export',
  ],
  [UserRole.VIEWER]: [
    // Read-only access
    'suppliers:view',
    'assets:view',
    'manufacturers:view',
    'tasks:view',
    'deals:view',
    'contacts:view',
    'inventory:view',
    'documents:view',
    'prices:view',
    'validation:view',
    'settings:view',
    'reports:view',
  ],
};

// Check if a role has a specific permission
export function hasPermission(role: UserRole | undefined, permission: Permission): boolean {
  if (!role) return false;
  return rolePermissions[role]?.includes(permission) ?? false;
}

// Check if a role has any of the specified permissions
export function hasAnyPermission(role: UserRole | undefined, permissions: Permission[]): boolean {
  if (!role) return false;
  return permissions.some((p) => hasPermission(role, p));
}

// Check if a role has all of the specified permissions
export function hasAllPermissions(role: UserRole | undefined, permissions: Permission[]): boolean {
  if (!role) return false;
  return permissions.every((p) => hasPermission(role, p));
}

// Get all permissions for a role
export function getPermissionsForRole(role: UserRole): Permission[] {
  return rolePermissions[role] || [];
}

// Permission groups for easier checking
export const permissionGroups = {
  canManageUsers: ['users:manage'] as Permission[],
  canApproveValidations: ['validation:approve', 'validation:reject'] as Permission[],
  canExportReports: ['reports:export'] as Permission[],
  canEditSettings: ['settings:edit'] as Permission[],
};
