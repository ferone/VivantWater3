import { Navigate } from 'react-router-dom';
import { Center, Paper, Text, Stack, ThemeIcon, Button, Group } from '@mantine/core';
import { IconLock, IconArrowLeft } from '@tabler/icons-react';
import { useAuth } from '../providers/AuthProvider';
import { UserRole } from '../../types';

interface RoleProtectedRouteProps {
  /**
   * Content to render if user has required role
   */
  children: React.ReactNode;
  /**
   * Roles that are allowed to access this route
   */
  allowedRoles: UserRole[];
  /**
   * Optional redirect path instead of showing access denied message.
   * If not provided, shows an access denied UI.
   */
  redirectTo?: string;
}

/**
 * Route guard that checks if the user has one of the allowed roles.
 * Use this to protect entire pages/routes based on user role.
 *
 * @example
 * // In Router.tsx
 * <Route
 *   path="admin/users"
 *   element={
 *     <RoleProtectedRoute allowedRoles={[UserRole.ADMIN]}>
 *       <UserManagementPage />
 *     </RoleProtectedRoute>
 *   }
 * />
 */
export function RoleProtectedRoute({
  children,
  allowedRoles,
  redirectTo,
}: RoleProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show nothing while loading auth state
  if (isLoading) {
    return null;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user has required role
  const hasRequiredRole = user && allowedRoles.includes(user.role);

  if (!hasRequiredRole) {
    // Redirect if path specified
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    // Otherwise show access denied message
    return (
      <Center h="60vh">
        <Paper p="xl" radius="md" withBorder shadow="sm" maw={400}>
          <Stack align="center" gap="md">
            <ThemeIcon size={64} color="red" variant="light" radius="xl">
              <IconLock size={32} />
            </ThemeIcon>
            <Text size="xl" fw={600}>
              Access Denied
            </Text>
            <Text size="sm" c="dimmed" ta="center">
              You don't have permission to access this page.
              <br />
              Contact an administrator if you need access.
            </Text>
            <Group mt="md">
              <Button
                variant="light"
                leftSection={<IconArrowLeft size={16} />}
                onClick={() => window.history.back()}
              >
                Go Back
              </Button>
              <Button component="a" href="/">
                Go to Dashboard
              </Button>
            </Group>
          </Stack>
        </Paper>
      </Center>
    );
  }

  return <>{children}</>;
}

export default RoleProtectedRoute;
