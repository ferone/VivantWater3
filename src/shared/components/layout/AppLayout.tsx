import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  AppShell,
  Burger,
  Group,
  NavLink as MantineNavLink,
  ScrollArea,
  Text,
  Box,
  Avatar,
  Menu,
  UnstyledButton,
  Divider,
  Badge,
  Stack,
  useMantineTheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconDashboard,
  IconBuildingFactory2,
  IconBox,
  IconUsers,
  IconClipboardList,
  IconCurrencyDollar,
  IconFileText,
  IconSettings,
  IconLogout,
  IconChevronRight,
  IconDroplet,
  IconAlertTriangle,
  IconPackage,
  IconChecklist,
  IconBuildingWarehouse,
  IconAddressBook,
  IconTargetArrow,
  IconCalendarEvent,
  IconShield,
  IconUserCog,
} from '@tabler/icons-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { isDemoMode } from '../../../lib/supabase';
import { UserRole } from '../../../types';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: string;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  { label: 'Dashboard', icon: IconDashboard, path: '/' },
  {
    label: 'Suppliers',
    icon: IconBuildingFactory2,
    path: '/suppliers',
    children: [
      { label: 'All Suppliers', icon: IconBuildingFactory2, path: '/suppliers' },
      { label: 'Manufacturers', icon: IconBuildingWarehouse, path: '/manufacturers' },
    ],
  },
  {
    label: 'Assets',
    icon: IconBox,
    path: '/assets',
    children: [
      { label: 'All Assets', icon: IconBox, path: '/assets' },
      { label: 'Risk Matrix', icon: IconAlertTriangle, path: '/assets/risk-matrix' },
      { label: 'Validation', icon: IconChecklist, path: '/assets/validation' },
    ],
  },
  {
    label: 'Inventory',
    icon: IconPackage,
    path: '/inventory',
    children: [
      { label: 'Consumables', icon: IconPackage, path: '/inventory/consumables' },
      { label: 'Policies', icon: IconClipboardList, path: '/inventory/policies' },
    ],
  },
  {
    label: 'CRM',
    icon: IconUsers,
    path: '/crm',
    children: [
      { label: 'Contacts', icon: IconAddressBook, path: '/crm/contacts' },
      { label: 'Tasks', icon: IconCalendarEvent, path: '/crm/tasks' },
      { label: 'Deals', icon: IconTargetArrow, path: '/crm/deals' },
    ],
  },
  { label: 'Prices', icon: IconCurrencyDollar, path: '/prices' },
  { label: 'Documents', icon: IconFileText, path: '/documents' },
];

// Admin navigation (only shown to admins)
const adminNavigation: NavItem[] = [
  { label: 'User Management', icon: IconUserCog, path: '/admin/users' },
];

function NavItem({ item, depth = 0 }: { item: NavItem; depth?: number }) {
  const location = useLocation();
  const [opened, setOpened] = useState(
    item.children?.some((child) => location.pathname.startsWith(child.path)) ?? false
  );

  const isActive = item.children
    ? item.children.some((child) => location.pathname === child.path)
    : location.pathname === item.path;

  const hasChildren = item.children && item.children.length > 0;

  const Icon = item.icon;

  if (hasChildren) {
    return (
      <>
        <MantineNavLink
          label={item.label}
          leftSection={<Icon size={20} stroke={1.5} />}
          rightSection={
            <IconChevronRight
              size={14}
              style={{
                transform: opened ? 'rotate(90deg)' : 'none',
                transition: 'transform 200ms ease',
              }}
            />
          }
          opened={opened}
          onClick={() => setOpened(!opened)}
          active={isActive}
          variant="light"
        />
        {opened && item.children && (
          <Box ml="md">
            {item.children.map((child) => (
              <NavItem key={child.path} item={child} depth={depth + 1} />
            ))}
          </Box>
        )}
      </>
    );
  }

  return (
    <MantineNavLink
      component={NavLink}
      to={item.path}
      label={item.label}
      leftSection={<Icon size={20} stroke={1.5} />}
      rightSection={item.badge ? <Badge size="sm">{item.badge}</Badge> : undefined}
      active={location.pathname === item.path}
      variant="light"
    />
  );
}

export function AppLayout() {
  const [opened, { toggle }] = useDisclosure();
  const { user, logout } = useAuth();
  const theme = useMantineTheme();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 280,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      {/* Header */}
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Group gap="xs">
              <Box
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${theme.colors.blue[6]} 0%, ${theme.colors.cyan[6]} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconDroplet size={22} color="white" />
              </Box>
              <Stack gap={0}>
                <Text fw={700} size="md" lh={1.2}>
                  VivantWater2
                </Text>
                <Text size="xs" c="dimmed" lh={1}>
                  Supplier Management
                </Text>
              </Stack>
            </Group>
          </Group>

          <Group>
            {isDemoMode && (
              <Badge color="yellow" variant="light" size="sm">
                Demo Mode
              </Badge>
            )}

            {/* User Menu */}
            <Menu shadow="md" width={200} position="bottom-end">
              <Menu.Target>
                <UnstyledButton>
                  <Group gap="xs">
                    <Avatar
                      size="sm"
                      radius="xl"
                      color="blue"
                      src={user?.avatar_url}
                    >
                      {user?.full_name?.charAt(0) || 'U'}
                    </Avatar>
                    <Box visibleFrom="sm">
                      <Text size="sm" fw={500} lh={1}>
                        {user?.full_name || 'User'}
                      </Text>
                      <Text size="xs" c="dimmed" lh={1}>
                        {user?.role || 'viewer'}
                      </Text>
                    </Box>
                  </Group>
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>Account</Menu.Label>
                <Menu.Item leftSection={<IconSettings size={14} />}>
                  Settings
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item
                  color="red"
                  leftSection={<IconLogout size={14} />}
                  onClick={logout}
                >
                  Logout
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      {/* Sidebar Navigation */}
      <AppShell.Navbar p="md">
        <AppShell.Section grow component={ScrollArea}>
          <Stack gap={4}>
            {navigation.map((item) => (
              <NavItem key={item.path} item={item} />
            ))}

            {/* Admin Section - Only visible to admins */}
            {user?.role === UserRole.ADMIN && (
              <>
                <Divider my="sm" label={
                  <Group gap={4}>
                    <IconShield size={12} />
                    <Text size="xs">Admin</Text>
                  </Group>
                } labelPosition="center" />
                {adminNavigation.map((item) => (
                  <NavItem key={item.path} item={item} />
                ))}
              </>
            )}
          </Stack>
        </AppShell.Section>

        <AppShell.Section>
          <Divider my="sm" />
          <MantineNavLink
            component={NavLink}
            to="/settings"
            label="Settings"
            leftSection={<IconSettings size={20} stroke={1.5} />}
            variant="light"
          />
        </AppShell.Section>
      </AppShell.Navbar>

      {/* Main Content */}
      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
