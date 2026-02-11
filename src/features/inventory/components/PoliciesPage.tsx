import { useQuery } from '@tanstack/react-query';
import { Stack, Title, Paper, Text, Group, Badge, SimpleGrid, Card, Skeleton, Center, ThemeIcon } from '@mantine/core';
import { Link } from 'react-router-dom';
import { IconClipboardList } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi } from '../../../lib/api';

export function PoliciesPage() {
  const { data: assets, isLoading } = useQuery({
    queryKey: queryKeys.assets.lists(),
    queryFn: () => assetsApi.getAll(),
  });

  const consumables = assets?.filter((a) => a.consumable?.is_consumable) || [];

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Inventory Policies</Title><Skeleton height={400} /></Stack>;
  }

  return (
    <Stack gap="md">
      <Title order={2}>Inventory Policies</Title>

      <Paper p="md" radius="md">
        <Text size="sm" c="dimmed">
          Configure reorder points, safety stock levels, and replenishment policies for consumable assets.
          These settings help automate inventory management and ensure critical supplies are always available.
        </Text>
      </Paper>

      {consumables.length > 0 ? (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
          {consumables.map((asset) => {
            const consumable = asset.consumable!;
            const stockPercent = consumable.maximum_stock
              ? Math.round((consumable.current_stock / consumable.maximum_stock) * 100)
              : 0;
            const needsReorder = (consumable.current_stock || 0) <= (consumable.minimum_stock || 0);

            return (
              <Card key={asset.id} padding="md" radius="md" withBorder>
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text component={Link} to={`/assets/${asset.id}`} fw={500} c="blue" style={{ textDecoration: 'none' }}>
                      {asset.name}
                    </Text>
                    {needsReorder && <Badge color="red" size="sm">Reorder</Badge>}
                  </Group>

                  <Text size="xs" c="dimmed">{asset.tag_id}</Text>

                  <SimpleGrid cols={2} spacing="xs">
                    <Stack gap={2}>
                      <Text size="xs" c="dimmed">Current Stock</Text>
                      <Text size="sm" fw={500}>{consumable.current_stock || 0}</Text>
                    </Stack>
                    <Stack gap={2}>
                      <Text size="xs" c="dimmed">Stock Level</Text>
                      <Text size="sm" fw={500}>{stockPercent}%</Text>
                    </Stack>
                    <Stack gap={2}>
                      <Text size="xs" c="dimmed">Minimum</Text>
                      <Text size="sm">{consumable.minimum_stock || 0}</Text>
                    </Stack>
                    <Stack gap={2}>
                      <Text size="xs" c="dimmed">Maximum</Text>
                      <Text size="sm">{consumable.maximum_stock || 0}</Text>
                    </Stack>
                    <Stack gap={2}>
                      <Text size="xs" c="dimmed">Consumption Rate</Text>
                      <Text size="sm">{consumable.consumption_rate || 0} {consumable.consumption_unit?.replace('PER_', '/') || ''}</Text>
                    </Stack>
                    <Stack gap={2}>
                      <Text size="xs" c="dimmed">Unit Cost</Text>
                      <Text size="sm">${consumable.unit_cost_usd || 0}</Text>
                    </Stack>
                  </SimpleGrid>

                  {consumable.expected_lifespan_days && (
                    <Text size="xs" c="dimmed">
                      Expected lifespan: {consumable.expected_lifespan_days} days
                    </Text>
                  )}
                </Stack>
              </Card>
            );
          })}
        </SimpleGrid>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray"><IconClipboardList size={24} /></ThemeIcon>
              <Text c="dimmed">No inventory policies configured</Text>
              <Text size="xs" c="dimmed">Add consumable assets to set up policies</Text>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default PoliciesPage;
