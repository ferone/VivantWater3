import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Stack, Group, Title, Paper, Button, TextInput, Select, Grid, NumberInput, Skeleton } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconDeviceFloppy } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { assetsApi, manufacturersApi } from '../../../lib/api';
import { AssetCategory, CriticalityLevel } from '../../../types';

export function AssetFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = !!id;

  const { data: existingAsset, isLoading: assetLoading } = useQuery({
    queryKey: queryKeys.assets.detail(id!),
    queryFn: () => assetsApi.getById(id!),
    enabled: isEditing,
  });

  const { data: manufacturers } = useQuery({
    queryKey: queryKeys.manufacturers.lists(),
    queryFn: () => manufacturersApi.getAll(),
  });

  const form = useForm({
    initialValues: {
      tag_id: '', name: '', category: AssetCategory.HIGH_PRESSURE_PUMP,
      model: '', power: '', capacity: '', quantity: 1, location: '',
      original_manufacturer_id: '',
      criticality_level: CriticalityLevel.MEDIUM, risk_score: 50,
      lead_time_weeks: 8, downtime_impact_hours: 24,
    },
  });

  if (existingAsset && !form.isDirty()) {
    form.setValues({
      tag_id: existingAsset.tag_id || '',
      name: existingAsset.name || '',
      category: existingAsset.category,
      model: existingAsset.specs.model || '',
      power: existingAsset.specs.power || '',
      capacity: existingAsset.specs.capacity || '',
      quantity: existingAsset.quantity || 1,
      location: existingAsset.location || '',
      original_manufacturer_id: existingAsset.original_manufacturer_id || '',
      criticality_level: existingAsset.risk_profile?.criticality_level || CriticalityLevel.MEDIUM,
      risk_score: existingAsset.risk_profile?.risk_score || 50,
      lead_time_weeks: existingAsset.risk_profile?.lead_time_weeks || 8,
      downtime_impact_hours: existingAsset.risk_profile?.downtime_impact_hours || 24,
    });
  }

  const mutation = useMutation({
    mutationFn: async (values: typeof form.values) => {
      const assetData = {
        tag_id: values.tag_id, name: values.name, category: values.category,
        specs: { model: values.model, power: values.power, capacity: values.capacity },
        quantity: values.quantity, location: values.location,
        original_manufacturer_id: values.original_manufacturer_id || undefined,
        is_active: true,
      };

      if (isEditing) {
        const asset = await assetsApi.update(id!, assetData);
        if (asset) {
          await assetsApi.updateRiskProfile(id!, {
            criticality_level: values.criticality_level,
            criticality_score: values.criticality_level === CriticalityLevel.CRITICAL ? 10 :
                              values.criticality_level === CriticalityLevel.HIGH ? 7 :
                              values.criticality_level === CriticalityLevel.MEDIUM ? 5 : 3,
            risk_score: values.risk_score,
            lead_time_weeks: values.lead_time_weeks,
            downtime_impact_hours: values.downtime_impact_hours,
            has_validated_alternative: false,
            spare_parts_on_site: 0,
          });
        }
        return asset;
      } else {
        const asset = await assetsApi.create(assetData as any);
        await assetsApi.updateRiskProfile(asset.id, {
          criticality_level: values.criticality_level,
          criticality_score: values.criticality_level === CriticalityLevel.CRITICAL ? 10 :
                            values.criticality_level === CriticalityLevel.HIGH ? 7 :
                            values.criticality_level === CriticalityLevel.MEDIUM ? 5 : 3,
          risk_score: values.risk_score,
          lead_time_weeks: values.lead_time_weeks,
          downtime_impact_hours: values.downtime_impact_hours,
          has_validated_alternative: false,
          spare_parts_on_site: 0,
        });
        return asset;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      notifications.show({ message: isEditing ? 'Asset updated' : 'Asset created', color: 'green' });
      navigate(`/assets/${data?.id || id}`);
    },
    onError: () => notifications.show({ message: 'Failed to save asset', color: 'red' }),
  });

  if (isEditing && assetLoading) return <Stack><Skeleton height={40} /><Skeleton height={400} /></Stack>;

  return (
    <Stack gap="md">
      <Group>
        <Button component={Link} to={isEditing ? `/assets/${id}` : '/assets'} variant="subtle" leftSection={<IconArrowLeft size={16} />}>Back</Button>
        <Title order={2}>{isEditing ? 'Edit Asset' : 'Add New Asset'}</Title>
      </Group>

      <Paper p="md" radius="md">
        <form onSubmit={form.onSubmit((v) => mutation.mutate(v))}>
          <Stack gap="lg">
            <Title order={5}>Asset Information</Title>
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput label="Asset Name" required {...form.getInputProps('name')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput label="Tag ID" placeholder="e.g., 610-P-1A" required {...form.getInputProps('tag_id')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select label="Category" data={Object.values(AssetCategory).map((c) => ({ value: c, label: c.replace('_', ' ') }))} {...form.getInputProps('category')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select label="Original Manufacturer" data={manufacturers?.map((m) => ({ value: m.id, label: m.name })) || []} clearable searchable {...form.getInputProps('original_manufacturer_id')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput label="Model" {...form.getInputProps('model')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput label="Power" placeholder="e.g., 90 KW" {...form.getInputProps('power')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput label="Capacity" placeholder="e.g., 545 m³/h" {...form.getInputProps('capacity')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <NumberInput label="Quantity" min={1} {...form.getInputProps('quantity')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput label="Location" placeholder="e.g., RO Building" {...form.getInputProps('location')} />
              </Grid.Col>
            </Grid>

            <Title order={5}>Risk Profile</Title>
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select label="Criticality Level" data={Object.values(CriticalityLevel).map((c) => ({ value: c, label: c }))} {...form.getInputProps('criticality_level')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <NumberInput label="Risk Score" min={0} max={100} {...form.getInputProps('risk_score')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <NumberInput label="Lead Time (weeks)" min={0} {...form.getInputProps('lead_time_weeks')} />
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <NumberInput label="Downtime Impact (hours)" min={0} {...form.getInputProps('downtime_impact_hours')} />
              </Grid.Col>
            </Grid>

            <Group justify="flex-end" mt="md">
              <Button component={Link} to={isEditing ? `/assets/${id}` : '/assets'} variant="default">Cancel</Button>
              <Button type="submit" leftSection={<IconDeviceFloppy size={16} />} loading={mutation.isPending}>
                {isEditing ? 'Save Changes' : 'Create Asset'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </Stack>
  );
}

export default AssetFormPage;
