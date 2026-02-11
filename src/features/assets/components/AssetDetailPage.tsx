import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Stack, Group, Title, Text, Paper, Badge, Button, Tabs, Grid, Card, ThemeIcon,
  Skeleton, Progress, Table, Select, Modal, TextInput, NumberInput,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft, IconEdit, IconTrash, IconBox, IconAlertTriangle, IconPlus,
  IconLink, IconChecklist, IconPackage,
} from '@tabler/icons-react';
import { useState } from 'react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi, alternativeLinksApi, suppliersApi } from '../../../lib/api';
import type { Asset, AlternativeSupplierLink, Supplier } from '../../../types';
import { CriticalityColors, ValidationStatus, ValidationStatusColors } from '../../../types';

function getRiskColor(score: number): string {
  if (score >= 80) return 'red';
  if (score >= 60) return 'orange';
  if (score >= 40) return 'yellow';
  return 'green';
}

function RiskProfileCard({ asset }: { asset: Asset }) {
  const profile = asset.risk_profile;
  if (!profile) return <Text c="dimmed">No risk profile</Text>;

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={500}>Risk Profile</Text>
        <Badge color={CriticalityColors[profile.criticality_level]} size="lg">
          {profile.criticality_level}
        </Badge>
      </Group>

      <Grid>
        <Grid.Col span={6}>
          <Stack gap={4}>
            <Text size="xs" c="dimmed">Risk Score</Text>
            <Group gap="xs">
              <Progress value={profile.risk_score} color={getRiskColor(profile.risk_score)} w={80} />
              <Text fw={700}>{profile.risk_score}/100</Text>
            </Group>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={4}>
            <Text size="xs" c="dimmed">Lead Time</Text>
            <Text fw={500}>{profile.lead_time_weeks || 0} weeks</Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={4}>
            <Text size="xs" c="dimmed">Downtime Impact</Text>
            <Text fw={500}>{profile.downtime_impact_hours || 0} hours</Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={4}>
            <Text size="xs" c="dimmed">Spare Parts On Site</Text>
            <Text fw={500}>{profile.spare_parts_on_site || 0}</Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={4}>
            <Text size="xs" c="dimmed">Safety Stock</Text>
            <Text fw={500}>
              {profile.safety_stock_current || 0} / {profile.safety_stock_recommended || 0}
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={4}>
            <Text size="xs" c="dimmed">Validated Alternative</Text>
            <Badge color={profile.has_validated_alternative ? 'green' : 'red'} size="sm">
              {profile.has_validated_alternative ? 'Yes' : 'No'}
            </Badge>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

function AlternativesTab({ asset }: { asset: Asset }) {
  const [opened, { open, close }] = useDisclosure(false);
  const queryClient = useQueryClient();

  const { data: suppliers } = useQuery({
    queryKey: queryKeys.suppliers.lists(),
    queryFn: () => suppliersApi.getAll(),
  });

  const [formData, setFormData] = useState({
    supplier_id: '',
    product_model: '',
    price_estimate_usd: 0,
    lead_time_weeks: 0,
  });

  const createMutation = useMutation({
    mutationFn: () => alternativeLinksApi.create({
      asset_id: asset.id,
      supplier_id: formData.supplier_id,
      product_model: formData.product_model,
      price_estimate_usd: formData.price_estimate_usd,
      lead_time_weeks: formData.lead_time_weeks,
      validation_status: ValidationStatus.NOT_STARTED,
      is_primary: (asset.alternatives?.length || 0) === 0,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.detail(asset.id) });
      notifications.show({ message: 'Alternative added', color: 'green' });
      close();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ValidationStatus }) =>
      alternativeLinksApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.detail(asset.id) });
      notifications.show({ message: 'Status updated', color: 'green' });
    },
  });

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={500}>Alternative Suppliers</Text>
        <Button size="xs" leftSection={<IconPlus size={14} />} onClick={open}>
          Add Alternative
        </Button>
      </Group>

      {asset.alternatives && asset.alternatives.length > 0 ? (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Supplier</Table.Th>
              <Table.Th>Model</Table.Th>
              <Table.Th>Price Est.</Table.Th>
              <Table.Th>Lead Time</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {asset.alternatives.map((alt) => (
              <Table.Tr key={alt.id}>
                <Table.Td>
                  <Text size="sm" fw={500}>{alt.supplier?.name || alt.supplier_id}</Text>
                  {alt.is_primary && <Badge size="xs" ml="xs">Primary</Badge>}
                </Table.Td>
                <Table.Td>{alt.product_model || '-'}</Table.Td>
                <Table.Td>${alt.price_estimate_usd?.toLocaleString() || '-'}</Table.Td>
                <Table.Td>{alt.lead_time_weeks ? `${alt.lead_time_weeks}w` : '-'}</Table.Td>
                <Table.Td>
                  <Badge color={ValidationStatusColors[alt.validation_status]} size="sm">
                    {alt.validation_status.replace('_', ' ')}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Select
                    size="xs"
                    w={120}
                    data={Object.values(ValidationStatus).map((s) => ({ value: s, label: s.replace('_', ' ') }))}
                    value={alt.validation_status}
                    onChange={(v) => v && updateStatusMutation.mutate({ id: alt.id, status: v as ValidationStatus })}
                  />
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      ) : (
        <Text c="dimmed" size="sm">No alternative suppliers linked yet</Text>
      )}

      <Modal opened={opened} onClose={close} title="Add Alternative Supplier">
        <Stack gap="md">
          <Select
            label="Supplier"
            placeholder="Select supplier"
            data={suppliers?.map((s) => ({ value: s.id, label: s.name })) || []}
            searchable
            value={formData.supplier_id}
            onChange={(v) => setFormData({ ...formData, supplier_id: v || '' })}
          />
          <TextInput
            label="Product Model"
            value={formData.product_model}
            onChange={(e) => setFormData({ ...formData, product_model: e.target.value })}
          />
          <NumberInput
            label="Price Estimate (USD)"
            value={formData.price_estimate_usd}
            onChange={(v) => setFormData({ ...formData, price_estimate_usd: Number(v) || 0 })}
          />
          <NumberInput
            label="Lead Time (weeks)"
            value={formData.lead_time_weeks}
            onChange={(v) => setFormData({ ...formData, lead_time_weeks: Number(v) || 0 })}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={close}>Cancel</Button>
            <Button onClick={() => createMutation.mutate()} loading={createMutation.isPending}>
              Add
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: asset, isLoading, error } = useQuery({
    queryKey: queryKeys.assets.detail(id!),
    queryFn: () => assetsApi.getById(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => assetsApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      notifications.show({ message: 'Asset deleted', color: 'green' });
      navigate('/assets');
    },
  });

  if (isLoading) {
    return <Stack gap="md"><Skeleton height={40} width={300} /><Skeleton height={400} /></Stack>;
  }

  if (error || !asset) {
    return (
      <Stack gap="md">
        <Button component={Link} to="/assets" variant="subtle" leftSection={<IconArrowLeft size={16} />}>
          Back to Assets
        </Button>
        <Text c="red">Asset not found</Text>
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Group>
          <Button component={Link} to="/assets" variant="subtle" leftSection={<IconArrowLeft size={16} />}>
            Back
          </Button>
          <Stack gap={0}>
            <Title order={2}>{asset.name}</Title>
            <Text size="sm" c="dimmed">{asset.tag_id}</Text>
          </Stack>
        </Group>
        <Group>
          <Button component={Link} to={`/assets/${id}/edit`} variant="light" leftSection={<IconEdit size={16} />}>
            Edit
          </Button>
          <Button
            color="red" variant="light" leftSection={<IconTrash size={16} />}
            onClick={() => confirm('Delete this asset?') && deleteMutation.mutate()}
            loading={deleteMutation.isPending}
          >
            Delete
          </Button>
        </Group>
      </Group>

      <Grid>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="md">
            <Paper p="md" radius="md">
              <Stack gap="md">
                <Group gap="xs">
                  <ThemeIcon size="lg" variant="light"><IconBox size={20} /></ThemeIcon>
                  <div>
                    <Text size="sm" c="dimmed">Category</Text>
                    <Badge>{asset.category.replace('_', ' ')}</Badge>
                  </div>
                </Group>
                <Grid>
                  <Grid.Col span={6}>
                    <Text size="xs" c="dimmed">Model</Text>
                    <Text size="sm" fw={500}>{asset.specs.model}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="xs" c="dimmed">Quantity</Text>
                    <Text size="sm" fw={500}>{asset.quantity}</Text>
                  </Grid.Col>
                  {asset.specs.power && (
                    <Grid.Col span={6}>
                      <Text size="xs" c="dimmed">Power</Text>
                      <Text size="sm" fw={500}>{asset.specs.power}</Text>
                    </Grid.Col>
                  )}
                  {asset.specs.capacity && (
                    <Grid.Col span={6}>
                      <Text size="xs" c="dimmed">Capacity</Text>
                      <Text size="sm" fw={500}>{asset.specs.capacity}</Text>
                    </Grid.Col>
                  )}
                  {asset.location && (
                    <Grid.Col span={12}>
                      <Text size="xs" c="dimmed">Location</Text>
                      <Text size="sm" fw={500}>{asset.location}</Text>
                    </Grid.Col>
                  )}
                </Grid>
              </Stack>
            </Paper>

            <Paper p="md" radius="md">
              <RiskProfileCard asset={asset} />
            </Paper>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 8 }}>
          <Paper p="md" radius="md">
            <Tabs defaultValue="alternatives">
              <Tabs.List>
                <Tabs.Tab value="alternatives" leftSection={<IconLink size={14} />}>
                  Alternatives ({asset.alternatives?.length || 0})
                </Tabs.Tab>
                <Tabs.Tab value="consumable" leftSection={<IconPackage size={14} />}>
                  Consumable
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="alternatives" pt="md">
                <AlternativesTab asset={asset} />
              </Tabs.Panel>

              <Tabs.Panel value="consumable" pt="md">
                {asset.consumable?.is_consumable ? (
                  <Grid>
                    <Grid.Col span={6}>
                      <Text size="xs" c="dimmed">Current Stock</Text>
                      <Text fw={500}>{asset.consumable.current_stock}</Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="xs" c="dimmed">Min/Max Stock</Text>
                      <Text fw={500}>{asset.consumable.minimum_stock} / {asset.consumable.maximum_stock}</Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="xs" c="dimmed">Unit Cost</Text>
                      <Text fw={500}>${asset.consumable.unit_cost_usd}</Text>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Text size="xs" c="dimmed">Consumption Rate</Text>
                      <Text fw={500}>{asset.consumable.consumption_rate} {asset.consumable.consumption_unit}</Text>
                    </Grid.Col>
                  </Grid>
                ) : (
                  <Text c="dimmed" size="sm">This asset is not tracked as a consumable</Text>
                )}
              </Tabs.Panel>
            </Tabs>
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

export default AssetDetailPage;
