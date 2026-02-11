import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Stack, Title, Paper, Table, Badge, Button, Modal, TextInput, Textarea, Select, Group, ActionIcon, Skeleton, Center, ThemeIcon, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconBuildingWarehouse, IconExternalLink } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { manufacturersApi } from '../../../lib/api';
import type { Manufacturer } from '../../../types';
import { ManufacturerCategory } from '../../../types';

export function ManufacturersPage() {
  const [opened, { open, close }] = useDisclosure(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: manufacturers, isLoading } = useQuery({
    queryKey: queryKeys.manufacturers.lists(),
    queryFn: () => manufacturersApi.getAll(),
  });

  const form = useForm({
    initialValues: {
      name: '', country: '', category: ManufacturerCategory.PUMP,
      website: '', catalog_url: '', description: '', products: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: typeof form.values) => manufacturersApi.create({
      ...values,
      products: values.products.split(',').map((p) => p.trim()).filter(Boolean),
      is_active: true,
    } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.manufacturers.all });
      notifications.show({ message: 'Manufacturer created', color: 'green' });
      close();
      form.reset();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: typeof form.values) => manufacturersApi.update(editingId!, {
      ...values,
      products: values.products.split(',').map((p) => p.trim()).filter(Boolean),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.manufacturers.all });
      notifications.show({ message: 'Manufacturer updated', color: 'green' });
      close();
      setEditingId(null);
      form.reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => manufacturersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.manufacturers.all });
      notifications.show({ message: 'Manufacturer deleted', color: 'green' });
    },
  });

  const handleEdit = (mfr: Manufacturer) => {
    setEditingId(mfr.id);
    form.setValues({
      name: mfr.name, country: mfr.country || '', category: mfr.category,
      website: mfr.website || '', catalog_url: mfr.catalog_url || '',
      description: mfr.description || '', products: mfr.products.join(', '),
    });
    open();
  };

  const handleSubmit = (values: typeof form.values) => {
    if (editingId) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Manufacturers</Title><Skeleton height={400} /></Stack>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Manufacturers (OEMs)</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={() => { setEditingId(null); form.reset(); open(); }}>
          Add Manufacturer
        </Button>
      </Group>

      {manufacturers && manufacturers.length > 0 ? (
        <Paper radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Country</Table.Th>
                <Table.Th>Category</Table.Th>
                <Table.Th>Products</Table.Th>
                <Table.Th>Website</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {manufacturers.map((mfr) => (
                <Table.Tr key={mfr.id}>
                  <Table.Td><Text size="sm" fw={500}>{mfr.name}</Text></Table.Td>
                  <Table.Td><Text size="sm">{mfr.country || '-'}</Text></Table.Td>
                  <Table.Td><Badge size="sm" variant="light">{mfr.category}</Badge></Table.Td>
                  <Table.Td><Text size="xs" lineClamp={1}>{mfr.products.slice(0, 3).join(', ')}</Text></Table.Td>
                  <Table.Td>
                    {mfr.website && (
                      <ActionIcon component="a" href={mfr.website.startsWith('http') ? mfr.website : `https://${mfr.website}`} target="_blank" variant="subtle" size="sm">
                        <IconExternalLink size={14} />
                      </ActionIcon>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                      <ActionIcon variant="subtle" size="sm" onClick={() => handleEdit(mfr)}><IconEdit size={14} /></ActionIcon>
                      <ActionIcon variant="subtle" size="sm" color="red" onClick={() => confirm('Delete?') && deleteMutation.mutate(mfr.id)}>
                        <IconTrash size={14} />
                      </ActionIcon>
                    </Group>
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
              <ThemeIcon size="xl" variant="light" color="gray"><IconBuildingWarehouse size={24} /></ThemeIcon>
              <Text c="dimmed">No manufacturers yet</Text>
            </Stack>
          </Center>
        </Paper>
      )}

      <Modal opened={opened} onClose={() => { close(); setEditingId(null); form.reset(); }} title={editingId ? 'Edit Manufacturer' : 'Add Manufacturer'}>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput label="Name" required {...form.getInputProps('name')} />
            <TextInput label="Country" {...form.getInputProps('country')} />
            <Select label="Category" data={Object.values(ManufacturerCategory).map((c) => ({ value: c, label: c }))} {...form.getInputProps('category')} />
            <TextInput label="Website" {...form.getInputProps('website')} />
            <TextInput label="Catalog URL" {...form.getInputProps('catalog_url')} />
            <Textarea label="Description" rows={2} {...form.getInputProps('description')} />
            <TextInput label="Products (comma-separated)" {...form.getInputProps('products')} />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => { close(); setEditingId(null); }}>Cancel</Button>
              <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editingId ? 'Save' : 'Create'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}

export default ManufacturersPage;
