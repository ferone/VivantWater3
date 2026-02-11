import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Stack,
  Group,
  Title,
  Paper,
  Button,
  TextInput,
  Textarea,
  Select,
  Switch,
  Grid,
  NumberInput,
  TagsInput,
  Skeleton,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconDeviceFloppy } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { suppliersApi } from '../../../lib/api';
import type { Supplier } from '../../../types';
import { SupplierCategory, CompanySize } from '../../../types';

interface FormValues {
  name: string;
  name_zh: string;
  category: SupplierCategory;
  province: string;
  city: string;
  address: string;
  company_size: CompanySize | '';
  description: string;
  specializations: string[];
  products: string[];
  certifications: string[];
  website: string;
  email: string;
  phone: string;
  export_capabilities: boolean;
  year_established: number | '';
  key_clients: string[];
  production_capacity: string;
}

const provinces = [
  'Shanghai',
  'Jiangsu',
  'Zhejiang',
  'Guangdong',
  'Shandong',
  'Beijing',
  'Tianjin',
  'Hebei',
  'Liaoning',
  'Fujian',
  'Anhui',
  'Hubei',
  'Hunan',
  'Sichuan',
  'Henan',
  'Other',
];

export function SupplierFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = !!id;

  // Load existing supplier if editing
  const { data: existingSupplier, isLoading } = useQuery({
    queryKey: queryKeys.suppliers.detail(id!),
    queryFn: () => suppliersApi.getById(id!),
    enabled: isEditing,
  });

  const form = useForm<FormValues>({
    initialValues: {
      name: '',
      name_zh: '',
      category: SupplierCategory.MEMBRANE,
      province: '',
      city: '',
      address: '',
      company_size: '',
      description: '',
      specializations: [],
      products: [],
      certifications: [],
      website: '',
      email: '',
      phone: '',
      export_capabilities: false,
      year_established: '',
      key_clients: [],
      production_capacity: '',
    },
    validate: {
      name: (value) => (value.trim() ? null : 'Name is required'),
      category: (value) => (value ? null : 'Category is required'),
    },
  });

  // Update form when data loads
  if (existingSupplier && !form.isDirty()) {
    form.setValues({
      name: existingSupplier.name || '',
      name_zh: existingSupplier.name_zh || '',
      category: existingSupplier.category,
      province: existingSupplier.province || '',
      city: existingSupplier.city || '',
      address: existingSupplier.address || '',
      company_size: existingSupplier.company_size || '',
      description: existingSupplier.description || '',
      specializations: existingSupplier.specializations || [],
      products: existingSupplier.products || [],
      certifications: existingSupplier.certifications || [],
      website: existingSupplier.website || '',
      email: existingSupplier.email || '',
      phone: existingSupplier.phone || '',
      export_capabilities: existingSupplier.export_capabilities || false,
      year_established: existingSupplier.year_established || '',
      key_clients: existingSupplier.key_clients || [],
      production_capacity: existingSupplier.production_capacity || '',
    });
  }

  const createMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const data: Partial<Supplier> = {
        ...values,
        company_size: values.company_size || undefined,
        year_established: values.year_established ? Number(values.year_established) : undefined,
        is_active: true,
        is_verified: false,
        alternative_for: [],
      };
      return suppliersApi.create(data as any);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
      notifications.show({ message: 'Supplier created successfully', color: 'green' });
      navigate(`/suppliers/${data.id}`);
    },
    onError: (error) => {
      notifications.show({ message: 'Failed to create supplier', color: 'red' });
      console.error(error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: FormValues) => {
      const data: Partial<Supplier> = {
        ...values,
        company_size: values.company_size || undefined,
        year_established: values.year_established ? Number(values.year_established) : undefined,
      };
      return suppliersApi.update(id!, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.detail(id!) });
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.lists() });
      notifications.show({ message: 'Supplier updated successfully', color: 'green' });
      navigate(`/suppliers/${id}`);
    },
    onError: (error) => {
      notifications.show({ message: 'Failed to update supplier', color: 'red' });
      console.error(error);
    },
  });

  const handleSubmit = (values: FormValues) => {
    if (isEditing) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  if (isEditing && isLoading) {
    return (
      <Stack gap="md">
        <Skeleton height={40} width={300} />
        <Skeleton height={600} />
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      {/* Header */}
      <Group justify="space-between">
        <Group>
          <Button
            component={Link}
            to={isEditing ? `/suppliers/${id}` : '/suppliers'}
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
          >
            Back
          </Button>
          <Title order={2}>{isEditing ? 'Edit Supplier' : 'Add New Supplier'}</Title>
        </Group>
      </Group>

      {/* Form */}
      <Paper p="md" radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="lg">
            {/* Basic Info */}
            <Grid>
              <Grid.Col span={12}>
                <Title order={5}>Basic Information</Title>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Company Name"
                  placeholder="Enter company name"
                  required
                  {...form.getInputProps('name')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Chinese Name"
                  placeholder="中文名称"
                  {...form.getInputProps('name_zh')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select
                  label="Category"
                  placeholder="Select category"
                  required
                  data={Object.values(SupplierCategory).map((c) => ({ value: c, label: c }))}
                  {...form.getInputProps('category')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <Select
                  label="Company Size"
                  placeholder="Select size"
                  data={Object.values(CompanySize).map((s) => ({ value: s, label: s }))}
                  clearable
                  {...form.getInputProps('company_size')}
                />
              </Grid.Col>

              <Grid.Col span={12}>
                <Textarea
                  label="Description"
                  placeholder="Company description..."
                  rows={3}
                  {...form.getInputProps('description')}
                />
              </Grid.Col>
            </Grid>

            {/* Location */}
            <Grid>
              <Grid.Col span={12}>
                <Title order={5}>Location</Title>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Select
                  label="Province"
                  placeholder="Select province"
                  data={provinces.map((p) => ({ value: p, label: p }))}
                  searchable
                  {...form.getInputProps('province')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput
                  label="City"
                  placeholder="Enter city"
                  {...form.getInputProps('city')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <NumberInput
                  label="Year Established"
                  placeholder="e.g., 2008"
                  min={1900}
                  max={new Date().getFullYear()}
                  {...form.getInputProps('year_established')}
                />
              </Grid.Col>

              <Grid.Col span={12}>
                <TextInput
                  label="Full Address"
                  placeholder="Enter full address"
                  {...form.getInputProps('address')}
                />
              </Grid.Col>
            </Grid>

            {/* Contact */}
            <Grid>
              <Grid.Col span={12}>
                <Title order={5}>Contact Information</Title>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput
                  label="Website"
                  placeholder="www.example.com"
                  {...form.getInputProps('website')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput
                  label="Email"
                  placeholder="contact@example.com"
                  {...form.getInputProps('email')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <TextInput
                  label="Phone"
                  placeholder="+86 ..."
                  {...form.getInputProps('phone')}
                />
              </Grid.Col>
            </Grid>

            {/* Products & Certifications */}
            <Grid>
              <Grid.Col span={12}>
                <Title order={5}>Products & Certifications</Title>
              </Grid.Col>

              <Grid.Col span={12}>
                <TagsInput
                  label="Products"
                  placeholder="Type and press Enter to add products"
                  {...form.getInputProps('products')}
                />
              </Grid.Col>

              <Grid.Col span={12}>
                <TagsInput
                  label="Specializations"
                  placeholder="Type and press Enter to add specializations"
                  {...form.getInputProps('specializations')}
                />
              </Grid.Col>

              <Grid.Col span={12}>
                <TagsInput
                  label="Certifications"
                  placeholder="e.g., ISO 9001, NSF/ANSI 61"
                  {...form.getInputProps('certifications')}
                />
              </Grid.Col>

              <Grid.Col span={12}>
                <TagsInput
                  label="Key Clients"
                  placeholder="Type and press Enter to add clients"
                  {...form.getInputProps('key_clients')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <TextInput
                  label="Production Capacity"
                  placeholder="e.g., 10,000 units/month"
                  {...form.getInputProps('production_capacity')}
                />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <Switch
                  label="Export Capabilities"
                  description="Company can export internationally"
                  mt="md"
                  {...form.getInputProps('export_capabilities', { type: 'checkbox' })}
                />
              </Grid.Col>
            </Grid>

            {/* Submit */}
            <Group justify="flex-end" mt="md">
              <Button
                component={Link}
                to={isEditing ? `/suppliers/${id}` : '/suppliers'}
                variant="default"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                leftSection={<IconDeviceFloppy size={16} />}
                loading={createMutation.isPending || updateMutation.isPending}
              >
                {isEditing ? 'Save Changes' : 'Create Supplier'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </Stack>
  );
}

export default SupplierFormPage;
