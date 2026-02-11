import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Stack,
  Title,
  Paper,
  Text,
  Group,
  Badge,
  Grid,
  Card,
  Skeleton,
  Center,
  ThemeIcon,
  TextInput,
  Table,
  ScrollArea,
  Switch,
  Chip,
  NumberInput,
  Select,
} from '@mantine/core';
import {
  IconCurrencyDollar,
  IconSearch,
  IconBox,
  IconPackage,
  IconCheck,
  IconClock,
  IconFlask,
  IconX,
  IconMinus,
} from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi, alternativeLinksApi } from '../../../lib/api';
import { ValidationStatus, ValidationStatusColors } from '../../../types';
import type { Asset, AlternativeSupplierLink } from '../../../types';

// Helper to format category for display
function formatCategory(category: string): string {
  return category
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
}

// Get icon for validation status
function getStatusIcon(status: ValidationStatus) {
  switch (status) {
    case ValidationStatus.APPROVED:
      return <IconCheck size={14} />;
    case ValidationStatus.TESTING:
      return <IconFlask size={14} />;
    case ValidationStatus.IN_PROGRESS:
      return <IconClock size={14} />;
    case ValidationStatus.REJECTED:
      return <IconX size={14} />;
    default:
      return <IconMinus size={14} />;
  }
}

export function PricesPage() {
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [consumablesOnly, setConsumablesOnly] = useState(false);

  const { data: assets, isLoading } = useQuery({
    queryKey: queryKeys.assets.lists(),
    queryFn: () => assetsApi.getAll(),
  });

  // Filter assets
  const filteredAssets = useMemo(() => {
    if (!assets) return [];

    return assets.filter((asset) => {
      // Search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const matches =
          asset.name.toLowerCase().includes(searchLower) ||
          asset.tag_id.toLowerCase().includes(searchLower) ||
          asset.original_manufacturer?.name.toLowerCase().includes(searchLower);
        if (!matches) return false;
      }

      // Category filter
      if (categoryFilter && asset.category !== categoryFilter) {
        return false;
      }

      // Consumables only
      if (consumablesOnly && !asset.consumable?.is_consumable) {
        return false;
      }

      return asset.is_active;
    });
  }, [assets, search, categoryFilter, consumablesOnly]);

  // Get selected asset
  const selectedAsset = useMemo(() => {
    if (!selectedAssetId || !assets) return null;
    return assets.find((a) => a.id === selectedAssetId) || null;
  }, [selectedAssetId, assets]);

  // Get unique categories from assets
  const categories = useMemo(() => {
    if (!assets) return [];
    const cats = new Set(assets.map((a) => a.category));
    return Array.from(cats).sort();
  }, [assets]);

  if (isLoading) {
    return (
      <Stack gap="md">
        <Title order={2}>Prices & Supplier Options</Title>
        <Skeleton height={400} />
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Prices & Supplier Options</Title>
        <Badge size="lg">{filteredAssets.length} Assets</Badge>
      </Group>

      <Paper p="md" radius="md">
        <Text size="sm" c="dimmed">
          View assets and their alternative supplier options. Click on an asset to see available
          suppliers with pricing, lead times, and validation status.
        </Text>
      </Paper>

      <Grid>
        {/* Left Panel: Asset List */}
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Paper p="md" radius="md" h="100%">
            <Stack gap="md">
              {/* Search */}
              <TextInput
                placeholder="Search assets..."
                leftSection={<IconSearch size={16} />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {/* Filters */}
              <Group gap="xs">
                <Switch
                  label="Consumables only"
                  checked={consumablesOnly}
                  onChange={(e) => setConsumablesOnly(e.currentTarget.checked)}
                  size="xs"
                />
              </Group>

              {/* Category chips */}
              <ScrollArea type="auto" offsetScrollbars>
                <Group gap="xs" wrap="nowrap">
                  <Chip
                    checked={categoryFilter === null}
                    onChange={() => setCategoryFilter(null)}
                    size="xs"
                  >
                    All
                  </Chip>
                  {categories.map((cat) => (
                    <Chip
                      key={cat}
                      checked={categoryFilter === cat}
                      onChange={() => setCategoryFilter(cat === categoryFilter ? null : cat)}
                      size="xs"
                    >
                      {formatCategory(cat)}
                    </Chip>
                  ))}
                </Group>
              </ScrollArea>

              {/* Asset List */}
              <ScrollArea h={450} type="auto" offsetScrollbars>
                <Stack gap="xs">
                  {filteredAssets.length > 0 ? (
                    filteredAssets.map((asset) => (
                      <AssetListItem
                        key={asset.id}
                        asset={asset}
                        isSelected={selectedAssetId === asset.id}
                        onClick={() => setSelectedAssetId(asset.id)}
                      />
                    ))
                  ) : (
                    <Center py="xl">
                      <Stack align="center" gap="xs">
                        <ThemeIcon size="lg" variant="light" color="gray">
                          <IconBox size={20} />
                        </ThemeIcon>
                        <Text size="sm" c="dimmed">
                          No assets found
                        </Text>
                      </Stack>
                    </Center>
                  )}
                </Stack>
              </ScrollArea>
            </Stack>
          </Paper>
        </Grid.Col>

        {/* Right Panel: Supplier Options */}
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Paper p="md" radius="md" h="100%">
            {selectedAsset ? (
              <SupplierOptionsPanel asset={selectedAsset} />
            ) : (
              <Center h={500}>
                <Stack align="center" gap="sm">
                  <ThemeIcon size="xl" variant="light" color="gray">
                    <IconCurrencyDollar size={28} />
                  </ThemeIcon>
                  <Text c="dimmed">Select an asset to view supplier options</Text>
                  <Text size="xs" c="dimmed">
                    Click on an asset from the list to see pricing and availability
                  </Text>
                </Stack>
              </Center>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

// Asset list item component
interface AssetListItemProps {
  asset: Asset;
  isSelected: boolean;
  onClick: () => void;
}

function AssetListItem({ asset, isSelected, onClick }: AssetListItemProps) {
  const alternativesCount = asset.alternatives?.length || 0;
  const isConsumable = asset.consumable?.is_consumable;

  return (
    <Card
      padding="sm"
      radius="sm"
      withBorder
      onClick={onClick}
      style={{
        cursor: 'pointer',
        borderColor: isSelected ? 'var(--mantine-color-blue-5)' : undefined,
        backgroundColor: isSelected ? 'var(--mantine-color-blue-light)' : undefined,
      }}
    >
      <Group justify="space-between" wrap="nowrap">
        <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
          <Group gap="xs" wrap="nowrap">
            <Text size="sm" fw={500} truncate>
              {asset.name}
            </Text>
            {isConsumable && (
              <ThemeIcon size="xs" variant="light" color="orange">
                <IconPackage size={10} />
              </ThemeIcon>
            )}
          </Group>
          <Text size="xs" c="dimmed" truncate>
            {asset.tag_id} • {asset.original_manufacturer?.name || 'Unknown OEM'}
          </Text>
        </Stack>

        <Stack gap={2} align="flex-end">
          <Badge size="xs" variant="light">
            {formatCategory(asset.category)}
          </Badge>
          <Text size="xs" c={alternativesCount > 0 ? 'blue' : 'dimmed'}>
            {alternativesCount} supplier{alternativesCount !== 1 ? 's' : ''}
          </Text>
        </Stack>
      </Group>
    </Card>
  );
}

// Supplier options panel component
interface SupplierOptionsPanelProps {
  asset: Asset;
}

function SupplierOptionsPanel({ asset }: SupplierOptionsPanelProps) {
  const queryClient = useQueryClient();
  const alternatives = asset.alternatives || [];

  // Mutation for updating price/lead time
  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<AlternativeSupplierLink> }) =>
      alternativeLinksApi.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.lists() });
    },
  });

  // Mutation for updating validation status
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ValidationStatus }) =>
      alternativeLinksApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.lists() });
    },
  });

  // Status options for dropdown
  const statusOptions = [
    { value: ValidationStatus.NOT_STARTED, label: 'Not Started' },
    { value: ValidationStatus.IN_PROGRESS, label: 'In Progress' },
    { value: ValidationStatus.TESTING, label: 'Testing' },
    { value: ValidationStatus.APPROVED, label: 'Approved' },
    { value: ValidationStatus.REJECTED, label: 'Rejected' },
  ];

  // Sort by validation status (approved first) then by price
  const sortedAlternatives = [...alternatives].sort((a, b) => {
    const statusOrder = {
      [ValidationStatus.APPROVED]: 0,
      [ValidationStatus.TESTING]: 1,
      [ValidationStatus.IN_PROGRESS]: 2,
      [ValidationStatus.NOT_STARTED]: 3,
      [ValidationStatus.REJECTED]: 4,
    };
    const statusDiff = statusOrder[a.validation_status] - statusOrder[b.validation_status];
    if (statusDiff !== 0) return statusDiff;
    return (a.price_estimate_usd || 999999) - (b.price_estimate_usd || 999999);
  });

  return (
    <Stack gap="md">
      {/* Asset Header */}
      <Group justify="space-between" align="flex-start">
        <Stack gap={2}>
          <Title order={4}>{asset.name}</Title>
          <Text size="sm" c="dimmed">
            {asset.tag_id} • {asset.original_manufacturer?.name || 'Unknown OEM'}
          </Text>
          {asset.specs && (
            <Text size="xs" c="dimmed">
              {asset.specs.model && `Model: ${asset.specs.model}`}
              {asset.specs.power && ` • ${asset.specs.power}`}
              {asset.specs.capacity && ` • ${asset.specs.capacity}`}
            </Text>
          )}
        </Stack>
        <Badge size="lg" variant="light">
          {formatCategory(asset.category)}
        </Badge>
      </Group>

      {/* Consumable Info if applicable */}
      {asset.consumable?.is_consumable && (
        <Paper p="sm" radius="sm" withBorder>
          <Group gap="lg">
            <Stack gap={0}>
              <Text size="xs" c="dimmed">
                Current Stock
              </Text>
              <Text size="sm" fw={500}>
                {asset.consumable.current_stock} units
              </Text>
            </Stack>
            <Stack gap={0}>
              <Text size="xs" c="dimmed">
                Unit Cost
              </Text>
              <Text size="sm" fw={500}>
                ${asset.consumable.unit_cost_usd?.toFixed(2) || '—'}
              </Text>
            </Stack>
            <Stack gap={0}>
              <Text size="xs" c="dimmed">
                Last Purchase
              </Text>
              <Text size="sm" fw={500}>
                ${asset.consumable.last_purchase_price?.toFixed(2) || '—'}
              </Text>
            </Stack>
          </Group>
        </Paper>
      )}

      {/* Supplier Options Table */}
      {sortedAlternatives.length > 0 ? (
        <ScrollArea>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Model</Table.Th>
                <Table.Th style={{ textAlign: 'right' }}>Price (USD)</Table.Th>
                <Table.Th style={{ textAlign: 'right' }}>Lead Time</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {sortedAlternatives.map((alt) => (
                <Table.Tr key={alt.id}>
                  <Table.Td>
                    <Stack gap={0}>
                      <Group gap="xs">
                        <Text size="sm" fw={500}>
                          {alt.supplier?.name || 'Unknown'}
                        </Text>
                        {alt.is_primary && (
                          <Badge size="xs" color="green" variant="filled">
                            Primary
                          </Badge>
                        )}
                      </Group>
                      {alt.supplier?.city && (
                        <Text size="xs" c="dimmed">
                          {alt.supplier.city}, {alt.supplier.province}
                        </Text>
                      )}
                    </Stack>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{alt.product_model || '—'}</Text>
                  </Table.Td>
                  <Table.Td style={{ textAlign: 'right' }}>
                    <NumberInput
                      value={alt.price_estimate_usd || ''}
                      onChange={(value) => {
                        const numValue = typeof value === 'number' ? value : undefined;
                        if (numValue !== alt.price_estimate_usd) {
                          updateMutation.mutate({
                            id: alt.id,
                            updates: { price_estimate_usd: numValue },
                          });
                        }
                      }}
                      prefix="$"
                      size="xs"
                      min={0}
                      max={10000000}
                      thousandSeparator=","
                      placeholder="—"
                      w={120}
                      hideControls
                      styles={{
                        input: { textAlign: 'right' },
                      }}
                    />
                  </Table.Td>
                  <Table.Td style={{ textAlign: 'right' }}>
                    <Text size="sm">
                      {alt.lead_time_weeks ? `${alt.lead_time_weeks} weeks` : '—'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Select
                      value={alt.validation_status}
                      onChange={(value) => {
                        if (value && value !== alt.validation_status) {
                          statusMutation.mutate({
                            id: alt.id,
                            status: value as ValidationStatus,
                          });
                        }
                      }}
                      data={statusOptions}
                      size="xs"
                      w={130}
                      allowDeselect={false}
                      styles={{
                        input: {
                          color: `var(--mantine-color-${ValidationStatusColors[alt.validation_status]}-6)`,
                          fontWeight: 500,
                        },
                      }}
                    />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea>
      ) : (
        <Center py="xl">
          <Stack align="center" gap="sm">
            <ThemeIcon size="lg" variant="light" color="gray">
              <IconCurrencyDollar size={20} />
            </ThemeIcon>
            <Text c="dimmed">No alternative suppliers linked</Text>
            <Text size="xs" c="dimmed">
              Add alternatives from the asset detail page
            </Text>
          </Stack>
        </Center>
      )}

      {/* Summary stats */}
      {sortedAlternatives.length > 0 && (
        <Group gap="lg" mt="sm">
          <Text size="xs" c="dimmed">
            <Text component="span" fw={500} c="green">
              {sortedAlternatives.filter((a) => a.validation_status === ValidationStatus.APPROVED).length}
            </Text>{' '}
            Approved
          </Text>
          <Text size="xs" c="dimmed">
            <Text component="span" fw={500} c="yellow">
              {sortedAlternatives.filter((a) => a.validation_status === ValidationStatus.TESTING).length}
            </Text>{' '}
            Testing
          </Text>
          <Text size="xs" c="dimmed">
            <Text component="span" fw={500} c="blue">
              {sortedAlternatives.filter((a) => a.validation_status === ValidationStatus.IN_PROGRESS).length}
            </Text>{' '}
            In Progress
          </Text>
          <Text size="xs" c="dimmed">
            <Text component="span" fw={500} c="gray">
              {sortedAlternatives.filter((a) => a.validation_status === ValidationStatus.NOT_STARTED).length}
            </Text>{' '}
            Not Started
          </Text>
        </Group>
      )}
    </Stack>
  );
}

export default PricesPage;
