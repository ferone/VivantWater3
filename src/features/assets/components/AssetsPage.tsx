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
  Table,
  Badge,
  ActionIcon,
  Menu,
  Skeleton,
  Text,
  Progress,
  Tooltip,
  Pagination,
  Center,
  ThemeIcon,
} from '@mantine/core';
import {
  IconSearch,
  IconPlus,
  IconDotsVertical,
  IconEye,
  IconEdit,
  IconTrash,
  IconBox,
  IconAlertTriangle,
} from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi } from '../../../lib/api';
import { useUIStore } from '../../../lib/store';
import type { Asset } from '../../../types';
import { AssetCategory, CriticalityLevel, CriticalityColors, AssetCategoryGroups } from '../../../types';

const ITEMS_PER_PAGE = 15;

function getRiskColor(score: number): string {
  if (score >= 80) return 'red';
  if (score >= 60) return 'orange';
  if (score >= 40) return 'yellow';
  return 'green';
}

function AssetRow({ asset }: { asset: Asset }) {
  const riskScore = asset.risk_profile?.risk_score || 0;
  const criticality = asset.risk_profile?.criticality_level;

  return (
    <Table.Tr>
      <Table.Td>
        <Group gap="xs">
          <ThemeIcon size="sm" variant="light" color="blue">
            <IconBox size={12} />
          </ThemeIcon>
          <div>
            <Text size="sm" fw={500}>{asset.name}</Text>
            <Text size="xs" c="dimmed">{asset.tag_id}</Text>
          </div>
        </Group>
      </Table.Td>
      <Table.Td>
        <Badge size="sm" variant="light">
          {asset.category.replace('_', ' ')}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Text size="sm">{asset.specs.model}</Text>
      </Table.Td>
      <Table.Td>
        <Text size="sm">{asset.quantity}</Text>
      </Table.Td>
      <Table.Td>
        {criticality && (
          <Badge
            size="sm"
            color={CriticalityColors[criticality]}
          >
            {criticality}
          </Badge>
        )}
      </Table.Td>
      <Table.Td>
        <Group gap="xs">
          <Progress
            value={riskScore}
            color={getRiskColor(riskScore)}
            size="sm"
            w={60}
          />
          <Text size="xs" fw={500}>{riskScore}</Text>
        </Group>
      </Table.Td>
      <Table.Td>
        <Text size="sm">{asset.alternatives?.length || 0}</Text>
      </Table.Td>
      <Table.Td>
        <Group gap={4}>
          <Tooltip label="View">
            <ActionIcon
              component={Link}
              to={`/assets/${asset.id}`}
              variant="subtle"
              size="sm"
            >
              <IconEye size={14} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Edit">
            <ActionIcon
              component={Link}
              to={`/assets/${asset.id}/edit`}
              variant="subtle"
              size="sm"
            >
              <IconEdit size={14} />
            </ActionIcon>
          </Tooltip>
          <Menu shadow="md" width={120}>
            <Menu.Target>
              <ActionIcon variant="subtle" size="sm">
                <IconDotsVertical size={14} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item color="red" leftSection={<IconTrash size={14} />}>
                Delete
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Table.Td>
    </Table.Tr>
  );
}

export function AssetsPage() {
  const [page, setPage] = useState(1);
  const { assetFilters, setAssetFilters } = useUIStore();

  const { data: assets, isLoading } = useQuery({
    queryKey: queryKeys.assets.list(assetFilters),
    queryFn: () => assetsApi.getAll({
      category: assetFilters.category !== 'all' ? assetFilters.category : undefined,
      search: assetFilters.search || undefined,
      minRiskScore: assetFilters.minRiskScore || undefined,
    }),
  });

  // Pagination
  const totalPages = Math.ceil((assets?.length || 0) / ITEMS_PER_PAGE);
  const paginatedAssets = assets?.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  // Category options grouped
  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { group: 'Pumps', items: AssetCategoryGroups.Pumps.map(c => ({ value: c, label: c.replace('_', ' ') })) },
    { group: 'Filtration', items: AssetCategoryGroups.Filtration.map(c => ({ value: c, label: c.replace('_', ' ') })) },
    { group: 'Electrical', items: AssetCategoryGroups.Electrical.map(c => ({ value: c, label: c.replace('_', ' ') })) },
    { group: 'Other', items: AssetCategoryGroups.Other.map(c => ({ value: c, label: c.replace('_', ' ') })) },
  ];

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between">
        <Title order={2}>Assets</Title>
        <Group>
          <Button
            component={Link}
            to="/assets/risk-matrix"
            variant="light"
            leftSection={<IconAlertTriangle size={16} />}
          >
            Risk Matrix
          </Button>
          <Button
            component={Link}
            to="/assets/new"
            leftSection={<IconPlus size={16} />}
          >
            Add Asset
          </Button>
        </Group>
      </Group>

      {/* Filters */}
      <Paper p="md" radius="md">
        <Group>
          <TextInput
            placeholder="Search assets..."
            leftSection={<IconSearch size={16} />}
            value={assetFilters.search}
            onChange={(e) => {
              setAssetFilters({ search: e.currentTarget.value });
              setPage(1);
            }}
            style={{ flex: 1 }}
          />
          <Select
            placeholder="Category"
            data={Object.values(AssetCategory).map((c) => ({ value: c, label: c.replace('_', ' ') }))}
            value={assetFilters.category !== 'all' ? assetFilters.category : null}
            onChange={(value) => {
              setAssetFilters({ category: value || 'all' });
              setPage(1);
            }}
            w={200}
            clearable
          />
          <Select
            placeholder="Min Risk Score"
            data={[
              { value: '0', label: 'All' },
              { value: '40', label: '40+' },
              { value: '60', label: '60+' },
              { value: '80', label: '80+ (High Risk)' },
            ]}
            value={assetFilters.minRiskScore?.toString() || null}
            onChange={(value) => {
              setAssetFilters({ minRiskScore: value ? parseInt(value) : null });
              setPage(1);
            }}
            w={150}
            clearable
          />
        </Group>
      </Paper>

      {/* Results count */}
      <Text size="sm" c="dimmed">
        {assets?.length || 0} assets found
      </Text>

      {/* Assets Table */}
      {isLoading ? (
        <Stack gap="xs">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} height={50} radius="md" />
          ))}
        </Stack>
      ) : paginatedAssets && paginatedAssets.length > 0 ? (
        <Paper radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Asset</Table.Th>
                <Table.Th>Category</Table.Th>
                <Table.Th>Model</Table.Th>
                <Table.Th>Qty</Table.Th>
                <Table.Th>Criticality</Table.Th>
                <Table.Th>Risk Score</Table.Th>
                <Table.Th>Alternatives</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {paginatedAssets.map((asset) => (
                <AssetRow key={asset.id} asset={asset} />
              ))}
            </Table.Tbody>
          </Table>

          {totalPages > 1 && (
            <Center p="md">
              <Pagination
                total={totalPages}
                value={page}
                onChange={setPage}
                size="sm"
              />
            </Center>
          )}
        </Paper>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray">
                <IconBox size={24} />
              </ThemeIcon>
              <Text c="dimmed">No assets found</Text>
              <Button
                component={Link}
                to="/assets/new"
                variant="light"
                size="sm"
              >
                Add your first asset
              </Button>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default AssetsPage;
