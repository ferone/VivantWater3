import { useQuery } from '@tanstack/react-query';
import {
  Grid,
  Paper,
  Title,
  Text,
  Group,
  Stack,
  Badge,
  SimpleGrid,
  RingProgress,
  Center,
  ThemeIcon,
  Progress,
  Card,
  Skeleton,
} from '@mantine/core';
import {
  IconBuildingFactory2,
  IconBox,
  IconAlertTriangle,
  IconChecklist,
  IconCalendarEvent,
  IconTrendingUp,
  IconPackage,
  IconTargetArrow,
} from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { dashboardApi } from '../../../lib/api';
import type { DashboardSummary, ValidationSummary } from '../../../types';
import { ValidationStatusColors } from '../../../types';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  subtitle?: string;
  trend?: number;
}

function StatCard({ title, value, icon: Icon, color, subtitle, trend }: StatCardProps) {
  return (
    <Paper p="md" radius="md">
      <Group justify="space-between" align="flex-start">
        <Stack gap={4}>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            {title}
          </Text>
          <Text size="xl" fw={700}>
            {value}
          </Text>
          {subtitle && (
            <Text size="xs" c="dimmed">
              {subtitle}
            </Text>
          )}
          {trend !== undefined && (
            <Group gap={4}>
              <IconTrendingUp size={14} color={trend >= 0 ? 'green' : 'red'} />
              <Text size="xs" c={trend >= 0 ? 'green' : 'red'}>
                {trend >= 0 ? '+' : ''}{trend}%
              </Text>
            </Group>
          )}
        </Stack>
        <ThemeIcon size="lg" radius="md" variant="light" color={color}>
          <Icon size={20} />
        </ThemeIcon>
      </Group>
    </Paper>
  );
}

function ValidationProgress({ data }: { data: ValidationSummary }) {
  const total = data.notStarted + data.inProgress + data.testing + data.approved + data.rejected;
  const approvedPercent = total > 0 ? Math.round((data.approved / total) * 100) : 0;

  return (
    <Paper p="md" radius="md">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={5}>Validation Progress</Title>
          <Badge color="blue">{total} Total</Badge>
        </Group>

        <Group justify="center">
          <RingProgress
            size={120}
            thickness={12}
            roundCaps
            sections={[
              { value: (data.approved / total) * 100 || 0, color: ValidationStatusColors.APPROVED },
              { value: (data.testing / total) * 100 || 0, color: ValidationStatusColors.TESTING },
              { value: (data.inProgress / total) * 100 || 0, color: ValidationStatusColors.IN_PROGRESS },
              { value: (data.notStarted / total) * 100 || 0, color: ValidationStatusColors.NOT_STARTED },
              { value: (data.rejected / total) * 100 || 0, color: ValidationStatusColors.REJECTED },
            ]}
            label={
              <Center>
                <Stack gap={0} align="center">
                  <Text size="lg" fw={700}>
                    {approvedPercent}%
                  </Text>
                  <Text size="xs" c="dimmed">
                    Approved
                  </Text>
                </Stack>
              </Center>
            }
          />
        </Group>

        <Stack gap="xs">
          <Group justify="space-between">
            <Group gap="xs">
              <Badge size="xs" color="gray" variant="dot" />
              <Text size="sm">Not Started</Text>
            </Group>
            <Text size="sm" fw={500}>{data.notStarted}</Text>
          </Group>
          <Group justify="space-between">
            <Group gap="xs">
              <Badge size="xs" color="blue" variant="dot" />
              <Text size="sm">In Progress</Text>
            </Group>
            <Text size="sm" fw={500}>{data.inProgress}</Text>
          </Group>
          <Group justify="space-between">
            <Group gap="xs">
              <Badge size="xs" color="yellow" variant="dot" />
              <Text size="sm">Testing</Text>
            </Group>
            <Text size="sm" fw={500}>{data.testing}</Text>
          </Group>
          <Group justify="space-between">
            <Group gap="xs">
              <Badge size="xs" color="green" variant="dot" />
              <Text size="sm">Approved</Text>
            </Group>
            <Text size="sm" fw={500}>{data.approved}</Text>
          </Group>
          <Group justify="space-between">
            <Group gap="xs">
              <Badge size="xs" color="red" variant="dot" />
              <Text size="sm">Rejected</Text>
            </Group>
            <Text size="sm" fw={500}>{data.rejected}</Text>
          </Group>
        </Stack>
      </Stack>
    </Paper>
  );
}

function QuickActions() {
  return (
    <Paper p="md" radius="md">
      <Stack gap="md">
        <Title order={5}>Quick Actions</Title>
        <SimpleGrid cols={2} spacing="sm">
          <Card
            component="a"
            href="/suppliers/new"
            padding="sm"
            radius="md"
            withBorder
            style={{ cursor: 'pointer' }}
          >
            <Group>
              <ThemeIcon size="md" variant="light" color="blue">
                <IconBuildingFactory2 size={16} />
              </ThemeIcon>
              <Text size="sm">Add Supplier</Text>
            </Group>
          </Card>
          <Card
            component="a"
            href="/assets/new"
            padding="sm"
            radius="md"
            withBorder
            style={{ cursor: 'pointer' }}
          >
            <Group>
              <ThemeIcon size="md" variant="light" color="green">
                <IconBox size={16} />
              </ThemeIcon>
              <Text size="sm">Add Asset</Text>
            </Group>
          </Card>
          <Card
            component="a"
            href="/crm/tasks"
            padding="sm"
            radius="md"
            withBorder
            style={{ cursor: 'pointer' }}
          >
            <Group>
              <ThemeIcon size="md" variant="light" color="orange">
                <IconCalendarEvent size={16} />
              </ThemeIcon>
              <Text size="sm">View Tasks</Text>
            </Group>
          </Card>
          <Card
            component="a"
            href="/assets/validation"
            padding="sm"
            radius="md"
            withBorder
            style={{ cursor: 'pointer' }}
          >
            <Group>
              <ThemeIcon size="md" variant="light" color="cyan">
                <IconChecklist size={16} />
              </ThemeIcon>
              <Text size="sm">Validations</Text>
            </Group>
          </Card>
        </SimpleGrid>
      </Stack>
    </Paper>
  );
}

export function DashboardPage() {
  const { data: summary, isLoading: summaryLoading } = useQuery<DashboardSummary>({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: () => dashboardApi.getSummary(),
  });

  const { data: validation, isLoading: validationLoading } = useQuery<ValidationSummary>({
    queryKey: queryKeys.dashboard.validationSummary(),
    queryFn: () => dashboardApi.getValidationSummary(),
  });

  if (summaryLoading || validationLoading) {
    return (
      <Stack gap="md">
        <Title order={2}>Dashboard</Title>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={100} radius="md" />
          ))}
        </SimpleGrid>
        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Skeleton height={300} radius="md" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Skeleton height={300} radius="md" />
          </Grid.Col>
        </Grid>
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Dashboard</Title>
        <Text size="sm" c="dimmed">
          Welcome to VivantWater2 Supplier Management System
        </Text>
      </Group>

      {/* KPI Cards */}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
        <StatCard
          title="Suppliers"
          value={summary?.totalSuppliers || 0}
          icon={IconBuildingFactory2}
          color="blue"
          subtitle="Active suppliers"
        />
        <StatCard
          title="Assets"
          value={summary?.totalAssets || 0}
          icon={IconBox}
          color="green"
          subtitle={`${summary?.criticalAssets || 0} critical`}
        />
        <StatCard
          title="High Risk"
          value={summary?.highRiskAssets || 0}
          icon={IconAlertTriangle}
          color="red"
          subtitle="Risk score > 70"
        />
        <StatCard
          title="Open Tasks"
          value={summary?.openTasks || 0}
          icon={IconCalendarEvent}
          color="orange"
          subtitle={`${summary?.overdueTasks || 0} overdue`}
        />
      </SimpleGrid>

      {/* Second Row */}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
        <StatCard
          title="Approved Validations"
          value={summary?.approvedValidations || 0}
          icon={IconChecklist}
          color="teal"
          subtitle={`${summary?.pendingValidations || 0} pending`}
        />
        <StatCard
          title="Active Deals"
          value={summary?.activeDeals || 0}
          icon={IconTargetArrow}
          color="violet"
          subtitle={`$${((summary?.totalDealValue || 0) / 1000).toFixed(0)}K total value`}
        />
        <StatCard
          title="Low Stock Items"
          value={summary?.lowStockItems || 0}
          icon={IconPackage}
          color={summary?.lowStockItems ? 'red' : 'green'}
          subtitle="Below minimum"
        />
        <StatCard
          title="Pending Validations"
          value={summary?.pendingValidations || 0}
          icon={IconChecklist}
          color="yellow"
          subtitle="Awaiting review"
        />
      </SimpleGrid>

      {/* Charts and Widgets */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Paper p="md" radius="md" h="100%">
            <Stack gap="md">
              <Title order={5}>Risk Overview</Title>
              <Text size="sm" c="dimmed">
                Asset criticality distribution
              </Text>

              <Stack gap="sm">
                <Group justify="space-between">
                  <Text size="sm">Critical Assets</Text>
                  <Text size="sm" fw={500}>{summary?.criticalAssets || 0}</Text>
                </Group>
                <Progress
                  value={summary?.totalAssets ? ((summary?.criticalAssets || 0) / summary.totalAssets) * 100 : 0}
                  color="red"
                  size="lg"
                  radius="xl"
                />

                <Group justify="space-between" mt="sm">
                  <Text size="sm">High Risk Score (70+)</Text>
                  <Text size="sm" fw={500}>{summary?.highRiskAssets || 0}</Text>
                </Group>
                <Progress
                  value={summary?.totalAssets ? ((summary?.highRiskAssets || 0) / summary.totalAssets) * 100 : 0}
                  color="orange"
                  size="lg"
                  radius="xl"
                />

                <Group justify="space-between" mt="sm">
                  <Text size="sm">With Validated Alternative</Text>
                  <Text size="sm" fw={500}>{summary?.approvedValidations || 0}</Text>
                </Group>
                <Progress
                  value={summary?.totalAssets ? ((summary?.approvedValidations || 0) / summary.totalAssets) * 100 : 0}
                  color="green"
                  size="lg"
                  radius="xl"
                />
              </Stack>
            </Stack>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          {validation && <ValidationProgress data={validation} />}
        </Grid.Col>
      </Grid>

      {/* Quick Actions */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <QuickActions />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Paper p="md" radius="md" h="100%">
            <Stack gap="md">
              <Title order={5}>Getting Started</Title>
              <Text size="sm" c="dimmed">
                VivantWater2 is your comprehensive supplier and asset management system for water treatment operations.
              </Text>
              <SimpleGrid cols={2} spacing="md">
                <Stack gap="xs">
                  <Text size="sm" fw={500}>Supplier Management</Text>
                  <Text size="xs" c="dimmed">
                    Add, edit, and track suppliers. Manage contacts, interactions, and deals.
                  </Text>
                </Stack>
                <Stack gap="xs">
                  <Text size="sm" fw={500}>Asset Tracking</Text>
                  <Text size="xs" c="dimmed">
                    Monitor plant equipment, risk profiles, and alternative supplier validations.
                  </Text>
                </Stack>
                <Stack gap="xs">
                  <Text size="sm" fw={500}>Inventory Control</Text>
                  <Text size="xs" c="dimmed">
                    Track consumables, set reorder policies, and manage stock levels.
                  </Text>
                </Stack>
                <Stack gap="xs">
                  <Text size="sm" fw={500}>CRM Features</Text>
                  <Text size="xs" c="dimmed">
                    Manage supplier relationships with contacts, tasks, and deal pipeline.
                  </Text>
                </Stack>
              </SimpleGrid>
            </Stack>
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

export default DashboardPage;
