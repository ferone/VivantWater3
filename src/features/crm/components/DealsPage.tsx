import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Stack, Title, Paper, Card, Badge, Button, Modal, TextInput, Textarea, Select, Group, NumberInput, Skeleton, Center, ThemeIcon, Text, SimpleGrid, Progress } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconTargetArrow, IconCurrencyDollar } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { queryKeys } from '../../../lib/queryClient';
import { dealsApi, suppliersApi } from '../../../lib/api';
import { DealStage, DealStageColors } from '../../../types';

const DEAL_STAGES_ORDER = [
  DealStage.INQUIRY, DealStage.QUALIFICATION, DealStage.SAMPLE_TESTING,
  DealStage.NEGOTIATION, DealStage.CONTRACT, DealStage.WON, DealStage.LOST,
];

export function DealsPage() {
  const [opened, { open, close }] = useDisclosure(false);
  const queryClient = useQueryClient();

  const { data: deals, isLoading } = useQuery({
    queryKey: queryKeys.deals.lists(),
    queryFn: () => dealsApi.getAll(),
  });

  const { data: suppliers } = useQuery({
    queryKey: queryKeys.suppliers.lists(),
    queryFn: () => suppliersApi.getAll(),
  });

  const { data: pipelineSummary } = useQuery({
    queryKey: queryKeys.deals.pipeline(),
    queryFn: () => dealsApi.getPipelineSummary(),
  });

  const form = useForm({
    initialValues: {
      title: '', description: '', supplier_id: '', value_usd: 0,
      probability: 50, expected_close_date: null as Date | null,
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: typeof form.values) => dealsApi.create({
      ...values,
      stage: DealStage.INQUIRY,
      expected_close_date: values.expected_close_date?.toISOString().split('T')[0],
      products: [],
    } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      notifications.show({ message: 'Deal created', color: 'green' });
      close();
      form.reset();
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: DealStage }) => dealsApi.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      notifications.show({ message: 'Deal stage updated', color: 'green' });
    },
  });

  const activeDeals = deals?.filter((d) => d.stage !== DealStage.WON && d.stage !== DealStage.LOST) || [];
  const totalValue = activeDeals.reduce((sum, d) => sum + (d.value_usd || 0), 0);
  const weightedValue = activeDeals.reduce((sum, d) => sum + ((d.value_usd || 0) * (d.probability || 0) / 100), 0);

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Deals Pipeline</Title><Skeleton height={400} /></Stack>;
  }

  // Group deals by stage
  const dealsByStage = DEAL_STAGES_ORDER.reduce((acc, stage) => {
    acc[stage] = deals?.filter((d) => d.stage === stage) || [];
    return acc;
  }, {} as Record<DealStage, typeof deals>);

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Deals Pipeline</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={() => { form.reset(); open(); }}>
          Add Deal
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Active Deals</Text>
            <Text size="xl" fw={700}>{activeDeals.length}</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Total Pipeline Value</Text>
            <Text size="xl" fw={700}>${totalValue.toLocaleString()}</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Weighted Value</Text>
            <Text size="xl" fw={700}>${weightedValue.toLocaleString()}</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Won Deals</Text>
            <Text size="xl" fw={700} c="green">{dealsByStage[DealStage.WON]?.length || 0}</Text>
          </Stack>
        </Paper>
      </SimpleGrid>

      {/* Pipeline Kanban View */}
      <Paper p="md" radius="md">
        <Text fw={500} mb="md">Pipeline Overview</Text>
        <SimpleGrid cols={{ base: 2, sm: 3, md: 5, lg: 7 }} spacing="sm">
          {DEAL_STAGES_ORDER.slice(0, 5).map((stage) => {
            const stageDeals = dealsByStage[stage] || [];
            const stageValue = stageDeals.reduce((sum, d) => sum + (d.value_usd || 0), 0);

            return (
              <Card key={stage} padding="sm" radius="md" withBorder>
                <Stack gap="xs">
                  <Badge color={DealStageColors[stage]} size="sm" fullWidth>
                    {stage.replace('_', ' ')}
                  </Badge>
                  <Group justify="space-between">
                    <Text size="sm" fw={500}>{stageDeals.length}</Text>
                    <Text size="xs" c="dimmed">${(stageValue / 1000).toFixed(0)}K</Text>
                  </Group>
                  <Stack gap={4}>
                    {stageDeals.slice(0, 3).map((deal) => (
                      <Card key={deal.id} padding="xs" radius="sm" withBorder>
                        <Text size="xs" fw={500} lineClamp={1}>{deal.title}</Text>
                        <Text size="xs" c="dimmed">${deal.value_usd?.toLocaleString() || 0}</Text>
                      </Card>
                    ))}
                    {stageDeals.length > 3 && (
                      <Text size="xs" c="dimmed" ta="center">+{stageDeals.length - 3} more</Text>
                    )}
                  </Stack>
                </Stack>
              </Card>
            );
          })}
        </SimpleGrid>
      </Paper>

      {/* Deals List */}
      {activeDeals.length > 0 ? (
        <Paper p="md" radius="md">
          <Text fw={500} mb="md">All Active Deals</Text>
          <Stack gap="sm">
            {activeDeals.map((deal) => (
              <Card key={deal.id} padding="sm" radius="md" withBorder>
                <Group justify="space-between">
                  <Group>
                    <Stack gap={2}>
                      <Text fw={500}>{deal.title}</Text>
                      {deal.supplier && (
                        <Text component={Link} to={`/suppliers/${deal.supplier_id}`} size="xs" c="blue" style={{ textDecoration: 'none' }}>
                          {deal.supplier.name}
                        </Text>
                      )}
                    </Stack>
                  </Group>
                  <Group>
                    <Stack gap={2} align="flex-end">
                      <Text fw={700}>${deal.value_usd?.toLocaleString() || 0}</Text>
                      <Text size="xs" c="dimmed">{deal.probability || 0}% probability</Text>
                    </Stack>
                    <Select
                      size="xs"
                      w={130}
                      data={DEAL_STAGES_ORDER.map((s) => ({ value: s, label: s.replace('_', ' ') }))}
                      value={deal.stage}
                      onChange={(v) => v && updateStageMutation.mutate({ id: deal.id, stage: v as DealStage })}
                    />
                  </Group>
                </Group>
                {deal.expected_close_date && (
                  <Text size="xs" c="dimmed" mt="xs">
                    Expected close: {new Date(deal.expected_close_date).toLocaleDateString()}
                  </Text>
                )}
              </Card>
            ))}
          </Stack>
        </Paper>
      ) : (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray"><IconTargetArrow size={24} /></ThemeIcon>
              <Text c="dimmed">No active deals</Text>
            </Stack>
          </Center>
        </Paper>
      )}

      <Modal opened={opened} onClose={() => { close(); form.reset(); }} title="Add Deal">
        <form onSubmit={form.onSubmit((v) => createMutation.mutate(v))}>
          <Stack gap="md">
            <TextInput label="Deal Title" required {...form.getInputProps('title')} />
            <Textarea label="Description" rows={2} {...form.getInputProps('description')} />
            <Select label="Supplier" required data={suppliers?.map((s) => ({ value: s.id, label: s.name })) || []} searchable {...form.getInputProps('supplier_id')} />
            <NumberInput label="Value (USD)" prefix="$" thousandSeparator="," {...form.getInputProps('value_usd')} />
            <NumberInput label="Probability (%)" min={0} max={100} suffix="%" {...form.getInputProps('probability')} />
            <DateInput label="Expected Close Date" {...form.getInputProps('expected_close_date')} />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => close()}>Cancel</Button>
              <Button type="submit" loading={createMutation.isPending}>Create</Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}

export default DealsPage;
