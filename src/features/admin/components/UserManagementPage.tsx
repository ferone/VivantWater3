import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Stack,
  Title,
  Paper,
  Table,
  Badge,
  Select,
  Switch,
  Group,
  Text,
  Avatar,
  Alert,
  Loader,
  Center,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconShield, IconAlertCircle, IconUsers, IconCrown } from '@tabler/icons-react';
import { usersApi } from '../../../lib/api';
import { useAuth } from '../../../app/providers/AuthProvider';
import { UserRole } from '../../../types';
import type { User } from '../../../types';

const roleColors: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'red',
  [UserRole.MANAGER]: 'orange',
  [UserRole.EDITOR]: 'blue',
  [UserRole.VIEWER]: 'gray',
};

const roleLabels: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Admin',
  [UserRole.MANAGER]: 'Manager',
  [UserRole.EDITOR]: 'Editor',
  [UserRole.VIEWER]: 'Viewer',
};

export function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { data: users, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      usersApi.updateRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      notifications.show({
        title: 'Success',
        message: 'User role updated successfully',
        color: 'green',
      });
    },
    onError: (error) => {
      notifications.show({
        title: 'Error',
        message: error instanceof Error ? error.message : 'Failed to update role',
        color: 'red',
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      usersApi.toggleActive(userId, isActive),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      notifications.show({
        title: 'Success',
        message: `User ${variables.isActive ? 'activated' : 'deactivated'} successfully`,
        color: 'green',
      });
    },
    onError: (error) => {
      notifications.show({
        title: 'Error',
        message: error instanceof Error ? error.message : 'Failed to update status',
        color: 'red',
      });
    },
  });

  const handleRoleChange = (userId: string, role: string | null) => {
    if (!role) return;

    // Prevent changing own role
    if (userId === currentUser?.id) {
      notifications.show({
        title: 'Warning',
        message: "You cannot change your own role",
        color: 'yellow',
      });
      return;
    }

    updateRoleMutation.mutate({ userId, role: role as UserRole });
  };

  const handleToggleActive = (user: User) => {
    // Prevent deactivating own account
    if (user.id === currentUser?.id) {
      notifications.show({
        title: 'Warning',
        message: "You cannot deactivate your own account",
        color: 'yellow',
      });
      return;
    }

    toggleActiveMutation.mutate({ userId: user.id, isActive: !user.is_active });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (error) {
    return (
      <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red">
        Failed to load users: {error instanceof Error ? error.message : 'Unknown error'}
      </Alert>
    );
  }

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between">
        <Group>
          <ThemeIcon size="lg" variant="light" color="blue">
            <IconUsers size={20} />
          </ThemeIcon>
          <div>
            <Title order={2}>User Management</Title>
            <Text size="sm" c="dimmed">
              Manage user roles and access permissions
            </Text>
          </div>
        </Group>
        <Badge size="lg" variant="light">
          {users?.length || 0} users
        </Badge>
      </Group>

      {/* Users Table */}
      <Paper radius="md" withBorder>
        {isLoading ? (
          <Center p="xl">
            <Loader size="lg" />
          </Center>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>User</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Role</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Last Login</Table.Th>
                <Table.Th>Created</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {users?.map((user) => (
                <Table.Tr key={user.id} opacity={user.is_active ? 1 : 0.5}>
                  <Table.Td>
                    <Group gap="sm">
                      <Avatar
                        size="sm"
                        color={roleColors[user.role]}
                        src={user.avatar_url}
                      >
                        {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </Avatar>
                      <div>
                        <Group gap={4}>
                          <Text size="sm" fw={500}>
                            {user.full_name || 'Unknown'}
                          </Text>
                          {user.id === currentUser?.id && (
                            <Tooltip label="This is you">
                              <Badge size="xs" variant="light" color="blue">
                                You
                              </Badge>
                            </Tooltip>
                          )}
                          {user.role === UserRole.ADMIN && (
                            <Tooltip label="Administrator">
                              <ThemeIcon size="xs" color="red" variant="light">
                                <IconCrown size={10} />
                              </ThemeIcon>
                            </Tooltip>
                          )}
                        </Group>
                        {user.department && (
                          <Text size="xs" c="dimmed">
                            {user.department}
                          </Text>
                        )}
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{user.email}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Select
                      size="xs"
                      w={120}
                      value={user.role}
                      onChange={(value) => handleRoleChange(user.id, value)}
                      data={Object.values(UserRole).map((role) => ({
                        value: role,
                        label: roleLabels[role],
                      }))}
                      disabled={user.id === currentUser?.id}
                      allowDeselect={false}
                    />
                  </Table.Td>
                  <Table.Td>
                    <Switch
                      size="sm"
                      checked={user.is_active}
                      onChange={() => handleToggleActive(user)}
                      disabled={user.id === currentUser?.id}
                      label={
                        <Badge
                          size="xs"
                          color={user.is_active ? 'green' : 'red'}
                          variant="light"
                        >
                          {user.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      }
                    />
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">
                      {formatDate(user.last_login_at)}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed">
                      {formatDate(user.created_at)}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
              {users?.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={6}>
                    <Center p="xl">
                      <Text c="dimmed">No users found</Text>
                    </Center>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        )}
      </Paper>

      {/* Help Text */}
      <Paper p="md" radius="md" withBorder bg="dark.8">
        <Group gap="xs">
          <IconShield size={16} />
          <Text size="sm" fw={500}>Role Permissions</Text>
        </Group>
        <Stack gap={4} mt="xs">
          <Text size="xs" c="dimmed">
            <Badge size="xs" color="red" mr={4}>Admin</Badge>
            Full access including user management and all settings
          </Text>
          <Text size="xs" c="dimmed">
            <Badge size="xs" color="orange" mr={4}>Manager</Badge>
            Can create, edit, and approve validations; view users
          </Text>
          <Text size="xs" c="dimmed">
            <Badge size="xs" color="blue" mr={4}>Editor</Badge>
            Can create and edit content; no delete or approval rights
          </Text>
          <Text size="xs" c="dimmed">
            <Badge size="xs" color="gray" mr={4}>Viewer</Badge>
            Read-only access to all data
          </Text>
        </Stack>
      </Paper>
    </Stack>
  );
}

export default UserManagementPage;
