import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Stack, Title, Paper, Table, Badge, Select, Text, Group, Skeleton, Progress, Center, ThemeIcon } from '@mantine/core';
import { Link } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import { IconChecklist } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi, alternativeLinksApi } from '../../../lib/api';
import { ValidationStatus, ValidationStatusColors } from '../../../types';

export function ValidationPage() {
  const queryClient = useQueryClient();

  const { data: assets, isLoading } = useQuery({
    queryKey: queryKeys.assets.lists(),
    queryFn: () => assetsApi.getAll(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ValidationStatus }) =>
      alternativeLinksApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      notifications.show({ message: 'Validation status updated', color: 'green' });
    },
  });

  // Flatten all alternatives from all assets
  const allAlternatives = assets?.flatMap((asset) =>
    (asset.alternatives || []).map((alt) => ({
      ...alt,
      assetName: asset.name,
      assetId: asset.id,
      assetTagId: asset.tag_id,
    }))
  ) || [];

  const statusCounts = {
    [ValidationStatus.NOT_STARTED]: allAlternatives.filter((a) => a.validation_status === ValidationStatus.NOT_STARTED).length,
    [ValidationStatus.IN_PROGRESS]: allAlternatives.filter((a) => a.validation_status === ValidationStatus.IN_PROGRESS).length,
    [ValidationStatus.TESTING]: allAlternatives.filter((a) => a.validation_status === ValidationStatus.TESTING).length,
    [ValidationStatus.APPROVED]: allAlternatives.filter((a) => a.validation_status === ValidationStatus.APPROVED).length,
    [ValidationStatus.REJECTED]: allAlternatives.filter((a) => a.validation_status === ValidationStatus.REJECTED).length,
  };

  const total = allAlternatives.length;
  const approved = statusCounts[ValidationStatus.APPROVED];

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Validation Tracker</Title><Skeleton height={400} /></Stack>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Validation Tracker</Title>
        <Group>
          {Object.entries(statusCounts).map(([status, count]) => (
            <Badge key={status} color={ValidationStatusColors[status as ValidationStatus]} variant="light">
              {status.replace('_', ' ')}: {count}
            </Badge>
          ))}
        </Group>
      </Group>

      <Paper p="md" radius="md">
        <Group justify="space-between" mb="md">
          <Text fw={500}>Overall Progress</Text>
          <Text size="sm">{approved} / {total} approved ({total > 0 ? Math.round((approved / total) * 100) : 0}%)</Text>
        </Group>
        <Progress.Root size="xl">
          <Progress.Section value={(statusCounts[ValidationStatus.APPROVED] / total) * 100} color="green" />
          <Progress.Section value={(statusCounts[ValidationStatus.TESTING] / total) * 100} color="yellow" />
          <Progress.Section value={(statusCounts[ValidationStatus.IN_PROGRESS] / total) * 100} color="blue" />
          <Progress.Section value={(statusCounts[ValidationStatus.NOT_STARTED] / total) * 100} color="gray" />
          <Progress.Section value={(statusCounts[ValidationStatus.REJECTED] / total) * 100} color="red" />
        </Progress.Root>
      </Paper>

      {allAlternatives.length > 0 ? (
        <Paper radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Asset</Table.Th>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Product Model</Table.Th>
                <Table.Th>Price Est.</Table.Th>
                <Table.Th>Lead Time</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Update</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {allAlternatives.map((alt) => (
                <Table.Tr key={alt.id}>
                  <Table.Td>
                    <Text component={Link} to={`/assets/${alt.assetId}`} size="sm" fw={500} c="blue" style={{ textDecoration: 'none' }}>
                      {alt.assetName}
                    </Text>
                    <Text size="xs" c="dimmed">{alt.assetTagId}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{alt.supplier?.name || alt.supplier_id}</Text>
                    {alt.is_primary && <Badge size="xs" ml="xs">Primary</Badge>}
                  </Table.Td>
                  <Table.Td><Text size="sm">{alt.product_model || '-'}</Text></Table.Td>
                  <Table.Td><Text size="sm">{alt.price_estimate_usd ? `$${alt.price_estimate_usd.toLocaleString()}` : '-'}</Text></Table.Td>
                  <Table.Td><Text size="sm">{alt.lead_time_weeks ? `${alt.lead_time_weeks}w` : '-'}</Text></Table.Td>
                  <Table.Td>
                    <Badge color={ValidationStatusColors[alt.validation_status]} size="sm">
                      {alt.validation_status.replace('_', ' ')}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Select
                      size="xs"
                      w={130}
                      data={Object.values(ValidationStatus).map((s) => ({ value: s, label: s.replace('_', ' ') }))}
                      value={alt.validation_status}
                      onChange={(v) => v && updateStatusMutation.mutate({ id: alt.id, status: v as ValidationStatus })}
                    />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray"><IconChecklist size={24} /></ThemeIcon>
              <Text c="dimmed">No alternative suppliers to validate</Text>
              <Text size="xs" c="dimmed">Link suppliers to assets first</Text>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default ValidationPage;
