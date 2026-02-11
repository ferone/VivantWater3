import { useQuery } from '@tanstack/react-query';
import { Stack, Title, Paper, Text, Group, Badge, SimpleGrid, Card, Progress, ThemeIcon, Skeleton } from '@mantine/core';
import { Link } from 'react-router-dom';
import { IconAlertTriangle, IconBox } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi } from '../../../lib/api';
import { CriticalityColors, CriticalityLevel } from '../../../types';

function getRiskColor(score: number): string {
  if (score >= 80) return 'red';
  if (score >= 60) return 'orange';
  if (score >= 40) return 'yellow';
  return 'green';
}

export function RiskMatrixPage() {
  const { data: assets, isLoading } = useQuery({
    queryKey: queryKeys.assets.lists(),
    queryFn: () => assetsApi.getAll(),
  });

  const criticalAssets = assets?.filter((a) => a.risk_profile?.criticality_level === CriticalityLevel.CRITICAL) || [];
  const highRiskAssets = assets?.filter((a) => (a.risk_profile?.risk_score || 0) >= 70) || [];
  const unvalidated = assets?.filter((a) => !a.risk_profile?.has_validated_alternative) || [];

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Risk Matrix</Title><Skeleton height={400} /></Stack>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Risk Matrix</Title>
        <Group>
          <Badge color="red" size="lg">{criticalAssets.length} Critical</Badge>
          <Badge color="orange" size="lg">{highRiskAssets.length} High Risk</Badge>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Critical Assets</Text>
            <Text size="xl" fw={700}>{criticalAssets.length}</Text>
            <Text size="xs" c="dimmed">Plant shutdown if fails</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">High Risk Score (70+)</Text>
            <Text size="xl" fw={700}>{highRiskAssets.length}</Text>
            <Text size="xs" c="dimmed">Require immediate attention</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Without Validated Alt</Text>
            <Text size="xl" fw={700}>{unvalidated.length}</Text>
            <Text size="xs" c="dimmed">Need supplier validation</Text>
          </Stack>
        </Paper>
        <Paper p="md" radius="md">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Total Assets</Text>
            <Text size="xl" fw={700}>{assets?.length || 0}</Text>
            <Text size="xs" c="dimmed">In inventory</Text>
          </Stack>
        </Paper>
      </SimpleGrid>

      <Title order={4}>High Risk Assets</Title>
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {highRiskAssets.map((asset) => (
          <Card key={asset.id} component={Link} to={`/assets/${asset.id}`} padding="md" radius="md" withBorder style={{ textDecoration: 'none' }}>
            <Group justify="space-between" mb="xs">
              <Group gap="xs">
                <ThemeIcon size="sm" variant="light" color={getRiskColor(asset.risk_profile?.risk_score || 0)}>
                  <IconBox size={14} />
                </ThemeIcon>
                <Text fw={500} size="sm">{asset.name}</Text>
              </Group>
              <Badge color={CriticalityColors[asset.risk_profile?.criticality_level || CriticalityLevel.LOW]} size="xs">
                {asset.risk_profile?.criticality_level}
              </Badge>
            </Group>
            <Text size="xs" c="dimmed" mb="xs">{asset.tag_id}</Text>
            <Group gap="xs" mt="sm">
              <Progress value={asset.risk_profile?.risk_score || 0} color={getRiskColor(asset.risk_profile?.risk_score || 0)} w={100} size="sm" />
              <Text size="xs" fw={500}>Risk: {asset.risk_profile?.risk_score || 0}</Text>
            </Group>
            <Group gap="xs" mt="xs">
              <Text size="xs" c="dimmed">Lead time: {asset.risk_profile?.lead_time_weeks || 0}w</Text>
              <Text size="xs" c="dimmed">•</Text>
              <Text size="xs" c={asset.risk_profile?.has_validated_alternative ? 'green' : 'red'}>
                {asset.risk_profile?.has_validated_alternative ? 'Has alternative' : 'No alternative'}
              </Text>
            </Group>
          </Card>
        ))}
      </SimpleGrid>

      {highRiskAssets.length === 0 && (
        <Paper p="xl" radius="md">
          <Stack align="center" gap="sm">
            <ThemeIcon size="xl" variant="light" color="green"><IconAlertTriangle size={24} /></ThemeIcon>
            <Text c="dimmed">No high-risk assets found</Text>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}

export default RiskMatrixPage;
