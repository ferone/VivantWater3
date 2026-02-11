import { useQuery } from '@tanstack/react-query';
import { Stack, Title, Paper, Table, Badge, Text, Group, Progress, Skeleton, Center, ThemeIcon, SimpleGrid } from '@mantine/core';
import { Link } from 'react-router-dom';
import { IconPackage, IconAlertTriangle } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi } from '../../../lib/api';

export function ConsumablesPage() {
  const { data: assets, isLoading } = useQuery({
    queryKey: queryKeys.assets.lists(),
    queryFn: () => assetsApi.getAll(),
  });

  const consumables = assets?.filter((a) => a.consumable?.is_consumable) || [];
  const lowStock = consumables.filter((a) => (a.consumable?.current_stock || 0) <= (a.consumable?.minimum_stock || 0));
  const totalValue = consumables.reduce((sum, a) => sum + ((a.consumable?.current_stock || 0) * (a.consumable?.unit_cost_usd || 0)), 0);

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Consumables</Title><Skeleton height={400} /></Stack>;
  }

  const getStockStatus = (current: number, min: number, max: number) => {
    const percentage = max > 0 ? (current / max) * 100 : 0;
    if (current <= min) return { color: 'red', label: 'Low Stock' };
    if (percentage < 50) return { color: 'yellow', label: 'Medium' };
    return { color: 'green', label: 'Good' };
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Consumables Inventory</Title>
        {lowStock.length > 0 && (
          <Badge color="red" size="lg" leftSection={<IconAlertTriangle size={14} />}>
            {lowStock.length} Low Stock
          </Badge>
        )}
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Total Items</Text>
            <Text size="xl" fw={700}>{consumables.length}</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Low Stock Items</Text>
            <Text size="xl" fw={700} c="red">{lowStock.length}</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Total Inventory Value</Text>
            <Text size="xl" fw={700}>${totalValue.toLocaleString()}</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Avg Stock Level</Text>
            <Text size="xl" fw={700}>
              {consumables.length > 0
                ? Math.round(consumables.reduce((sum, a) => {
                    const max = a.consumable?.maximum_stock || 1;
                    const current = a.consumable?.current_stock || 0;
                    return sum + (current / max) * 100;
                  }, 0) / consumables.length)
                : 0}%
            </Text>
          </Stack>
        </Paper>
      </SimpleGrid>

      {consumables.length > 0 ? (
        <Paper radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Item</Table.Th>
                <Table.Th>Category</Table.Th>
                <Table.Th>Current Stock</Table.Th>
                <Table.Th>Min / Max</Table.Th>
                <Table.Th>Stock Level</Table.Th>
                <Table.Th>Unit Cost</Table.Th>
                <Table.Th>Total Value</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {consumables.map((asset) => {
                const consumable = asset.consumable!;
                const status = getStockStatus(
                  consumable.current_stock || 0,
                  consumable.minimum_stock || 0,
                  consumable.maximum_stock || 100
                );
                const stockPercentage = consumable.maximum_stock
                  ? ((consumable.current_stock || 0) / consumable.maximum_stock) * 100
                  : 0;
                const totalItemValue = (consumable.current_stock || 0) * (consumable.unit_cost_usd || 0);

                return (
                  <Table.Tr key={asset.id}>
                    <Table.Td>
                      <Text component={Link} to={`/assets/${asset.id}`} size="sm" fw={500} c="blue" style={{ textDecoration: 'none' }}>
                        {asset.name}
                      </Text>
                      <Text size="xs" c="dimmed">{asset.tag_id}</Text>
                    </Table.Td>
                    <Table.Td><Badge size="sm" variant="light">{asset.category.replace('_', ' ')}</Badge></Table.Td>
                    <Table.Td><Text size="sm" fw={500}>{consumable.current_stock || 0}</Text></Table.Td>
                    <Table.Td><Text size="sm">{consumable.minimum_stock || 0} / {consumable.maximum_stock || 0}</Text></Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Progress value={stockPercentage} color={status.color} w={60} size="sm" />
                        <Text size="xs">{Math.round(stockPercentage)}%</Text>
                      </Group>
                    </Table.Td>
                    <Table.Td><Text size="sm">${consumable.unit_cost_usd || 0}</Text></Table.Td>
                    <Table.Td><Text size="sm" fw={500}>${totalItemValue.toLocaleString()}</Text></Table.Td>
                    <Table.Td><Badge size="sm" color={status.color}>{status.label}</Badge></Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Paper>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray"><IconPackage size={24} /></ThemeIcon>
              <Text c="dimmed">No consumables tracked</Text>
              <Text size="xs" c="dimmed">Mark assets as consumable to track inventory</Text>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default ConsumablesPage;
