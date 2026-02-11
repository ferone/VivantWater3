import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Stack,
  Group,
  Title,
  TextInput,
  Select,
  Button,
  Paper,
  SimpleGrid,
  Card,
  Text,
  Badge,
  ActionIcon,
  Menu,
  Skeleton,
  Center,
  ThemeIcon,
  Tooltip,
  Pagination,
} from '@mantine/core';
import {
  IconSearch,
  IconPlus,
  IconDotsVertical,
  IconEye,
  IconEdit,
  IconTrash,
  IconBuildingFactory2,
  IconMapPin,
  IconStar,
  IconStarFilled,
  IconExternalLink,
  IconMail,
  IconPhone,
} from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { suppliersApi } from '../../../lib/api';
import { useUIStore, usePreferencesStore } from '../../../lib/store';
import type { Supplier } from '../../../types';
import { SupplierCategory, SupplierCategoryLabels } from '../../../types';
import { PermissionGate } from '../../../shared/components/PermissionGate';

const ITEMS_PER_PAGE = 12;

function SupplierCard({ supplier }: { supplier: Supplier }) {
  const { favoriteSuppliers, toggleFavoriteSupplier } = usePreferencesStore();
  const isFavorite = favoriteSuppliers.includes(supplier.id);

  const categoryColor = {
    [SupplierCategory.MEMBRANE]: 'blue',
    [SupplierCategory.PUMP]: 'green',
    [SupplierCategory.CHEMICAL]: 'orange',
    [SupplierCategory.SYSTEM]: 'violet',
    [SupplierCategory.ELECTRICAL]: 'yellow',
    [SupplierCategory.VALVE]: 'cyan',
  }[supplier.category] || 'gray';

  return (
    <Card shadow="sm" padding="md" radius="md" withBorder>
      <Card.Section withBorder inheritPadding py="xs">
        <Group justify="space-between">
          <Badge color={categoryColor} variant="light" size="sm">
            {SupplierCategoryLabels[supplier.category] || supplier.category}
          </Badge>
          <Group gap="xs">
            <Tooltip label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
              <ActionIcon
                variant="subtle"
                color={isFavorite ? 'yellow' : 'gray'}
                onClick={() => toggleFavoriteSupplier(supplier.id)}
              >
                {isFavorite ? <IconStarFilled size={16} /> : <IconStar size={16} />}
              </ActionIcon>
            </Tooltip>
            <Menu shadow="md" width={150}>
              <Menu.Target>
                <ActionIcon variant="subtle">
                  <IconDotsVertical size={16} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item
                  component={Link}
                  to={`/suppliers/${supplier.id}`}
                  leftSection={<IconEye size={14} />}
                >
                  View
                </Menu.Item>
                <PermissionGate permission="suppliers:edit">
                  <Menu.Item
                    component={Link}
                    to={`/suppliers/${supplier.id}/edit`}
                    leftSection={<IconEdit size={14} />}
                  >
                    Edit
                  </Menu.Item>
                </PermissionGate>
                <PermissionGate permission="suppliers:delete">
                  <Menu.Divider />
                  <Menu.Item color="red" leftSection={<IconTrash size={14} />}>
                    Delete
                  </Menu.Item>
                </PermissionGate>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Card.Section>

      <Stack gap="sm" mt="md">
        <Group gap="xs" wrap="nowrap">
          <ThemeIcon size="sm" variant="light" color={categoryColor}>
            <IconBuildingFactory2 size={14} />
          </ThemeIcon>
          <Text fw={600} size="sm" lineClamp={1}>
            {supplier.name}
          </Text>
        </Group>

        {supplier.name_zh && (
          <Text size="xs" c="dimmed" lineClamp={1}>
            {supplier.name_zh}
          </Text>
        )}

        <Group gap="xs">
          <IconMapPin size={12} color="gray" />
          <Text size="xs" c="dimmed">
            {supplier.city}, {supplier.province}
          </Text>
        </Group>

        {supplier.description && (
          <Text size="xs" c="dimmed" lineClamp={2}>
            {supplier.description}
          </Text>
        )}

        <Group gap="xs" wrap="wrap">
          {supplier.products.slice(0, 3).map((product) => (
            <Badge key={product} size="xs" variant="outline" color="gray">
              {product}
            </Badge>
          ))}
          {supplier.products.length > 3 && (
            <Badge size="xs" variant="outline" color="gray">
              +{supplier.products.length - 3}
            </Badge>
          )}
        </Group>
      </Stack>

      <Card.Section withBorder inheritPadding py="xs" mt="md">
        <Group justify="space-between">
          <Group gap="xs">
            {supplier.email && (
              <Tooltip label={supplier.email}>
                <ActionIcon size="sm" variant="subtle" color="gray">
                  <IconMail size={14} />
                </ActionIcon>
              </Tooltip>
            )}
            {supplier.phone && (
              <Tooltip label={supplier.phone}>
                <ActionIcon size="sm" variant="subtle" color="gray">
                  <IconPhone size={14} />
                </ActionIcon>
              </Tooltip>
            )}
            {supplier.website && (
              <Tooltip label="Visit website">
                <ActionIcon
                  size="sm"
                  variant="subtle"
                  color="gray"
                  component="a"
                  href={supplier.website.startsWith('http') ? supplier.website : `https://${supplier.website}`}
                  target="_blank"
                >
                  <IconExternalLink size={14} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
          <Button
            component={Link}
            to={`/suppliers/${supplier.id}`}
            size="xs"
            variant="light"
          >
            View Details
          </Button>
        </Group>
      </Card.Section>
    </Card>
  );
}

export function SuppliersPage() {
  const [page, setPage] = useState(1);
  const { supplierFilters, setSupplierFilters } = useUIStore();

  const { data: suppliers, isLoading } = useQuery({
    queryKey: queryKeys.suppliers.list(supplierFilters),
    queryFn: () => suppliersApi.getAll({
      category: supplierFilters.category !== 'all' ? supplierFilters.category : undefined,
      province: supplierFilters.province !== 'all' ? supplierFilters.province : undefined,
      search: supplierFilters.search || undefined,
    }),
  });

  // Pagination
  const totalPages = Math.ceil((suppliers?.length || 0) / ITEMS_PER_PAGE);
  const paginatedSuppliers = suppliers?.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  // Get unique provinces for filter
  const provinces = [...new Set(suppliers?.map((s) => s.province).filter(Boolean) || [])].sort();

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between">
        <Title order={2}>Suppliers</Title>
        <PermissionGate permission="suppliers:create">
          <Button
            component={Link}
            to="/suppliers/new"
            leftSection={<IconPlus size={16} />}
          >
            Add Supplier
          </Button>
        </PermissionGate>
      </Group>

      {/* Filters */}
      <Paper p="md" radius="md">
        <Group>
          <TextInput
            placeholder="Search suppliers..."
            leftSection={<IconSearch size={16} />}
            value={supplierFilters.search}
            onChange={(e) => {
              setSupplierFilters({ search: e.currentTarget.value });
              setPage(1);
            }}
            style={{ flex: 1 }}
          />
          <Select
            placeholder="Category"
            data={[
              { value: 'all', label: 'All Categories' },
              ...Object.entries(SupplierCategoryLabels).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
            value={supplierFilters.category}
            onChange={(value) => {
              setSupplierFilters({ category: value || 'all' });
              setPage(1);
            }}
            w={180}
            clearable
          />
          <Select
            placeholder="Province"
            data={[
              { value: 'all', label: 'All Provinces' },
              ...provinces.map((p) => ({ value: p!, label: p! })),
            ]}
            value={supplierFilters.province}
            onChange={(value) => {
              setSupplierFilters({ province: value || 'all' });
              setPage(1);
            }}
            w={180}
            clearable
          />
        </Group>
      </Paper>

      {/* Results count */}
      <Text size="sm" c="dimmed">
        {suppliers?.length || 0} suppliers found
      </Text>

      {/* Suppliers Grid */}
      {isLoading ? (
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} height={250} radius="md" />
          ))}
        </SimpleGrid>
      ) : paginatedSuppliers && paginatedSuppliers.length > 0 ? (
        <>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="md">
            {paginatedSuppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} />
            ))}
          </SimpleGrid>

          {totalPages > 1 && (
            <Center>
              <Pagination
                total={totalPages}
                value={page}
                onChange={setPage}
                size="sm"
              />
            </Center>
          )}
        </>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray">
                <IconBuildingFactory2 size={24} />
              </ThemeIcon>
              <Text c="dimmed">No suppliers found</Text>
              <Button
                component={Link}
                to="/suppliers/new"
                variant="light"
                size="sm"
              >
                Add your first supplier
              </Button>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default SuppliersPage;
