import { useQuery } from '@tanstack/react-query';
import { Stack, Title, Paper, Text, Group, Badge, SimpleGrid, Card, Skeleton, Center, ThemeIcon, Button } from '@mantine/core';
import { Link } from 'react-router-dom';
import { IconCurrencyDollar, IconFileText } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { suppliersApi } from '../../../lib/api';

export function PricesPage() {
  const { data: suppliers, isLoading } = useQuery({
    queryKey: queryKeys.suppliers.lists(),
    queryFn: () => suppliersApi.getAll(),
  });

  const activeSuppliers = suppliers?.filter((s) => s.is_active) || [];

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Price Lists</Title><Skeleton height={400} /></Stack>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Price Lists</Title>
        <Badge size="lg">{activeSuppliers.length} Suppliers</Badge>
      </Group>

      <Paper p="md" radius="md">
        <Text size="sm" c="dimmed">
          Manage price lists from your suppliers. Track pricing changes over time and compare quotes across suppliers.
          Price lists can be uploaded as documents or entered manually.
        </Text>
      </Paper>

      {activeSuppliers.length > 0 ? (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
          {activeSuppliers.map((supplier) => (
            <Card key={supplier.id} padding="md" radius="md" withBorder>
              <Stack gap="sm">
                <Group justify="space-between">
                  <Text component={Link} to={`/suppliers/${supplier.id}`} fw={500} c="blue" style={{ textDecoration: 'none' }}>
                    {supplier.name}
                  </Text>
                  <Badge size="sm" variant="light">
                    {supplier.category.split(' ')[0]}
                  </Badge>
                </Group>

                {supplier.name_zh && <Text size="xs" c="dimmed">{supplier.name_zh}</Text>}

                <Text size="sm" c="dimmed">{supplier.city}, {supplier.province}</Text>

                <Group gap="xs" wrap="wrap">
                  {supplier.products.slice(0, 3).map((product) => (
                    <Badge key={product} size="xs" variant="outline">
                      {product}
                    </Badge>
                  ))}
                </Group>

                <Group gap="xs" mt="xs">
                  <Button
                    component={Link}
                    to={`/suppliers/${supplier.id}`}
                    size="xs"
                    variant="light"
                    leftSection={<IconFileText size={14} />}
                  >
                    View Details
                  </Button>
                </Group>
              </Stack>
            </Card>
          ))}
        </SimpleGrid>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray"><IconCurrencyDollar size={24} /></ThemeIcon>
              <Text c="dimmed">No suppliers available</Text>
              <Text size="xs" c="dimmed">Add suppliers to manage their price lists</Text>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default PricesPage;
