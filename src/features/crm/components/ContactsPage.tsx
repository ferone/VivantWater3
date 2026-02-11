import { useQuery } from '@tanstack/react-query';
import { Stack, Title, Paper, Table, Badge, Text, Group, Skeleton, Center, ThemeIcon, TextInput, ActionIcon, Tooltip } from '@mantine/core';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconAddressBook, IconSearch, IconMail, IconPhone, IconBrandWechat } from '@tabler/icons-react';
import { queryKeys } from '../../../lib/queryClient';
import { suppliersApi, contactsApi } from '../../../lib/api';

export function ContactsPage() {
  const [search, setSearch] = useState('');

  const { data: suppliers, isLoading: suppliersLoading } = useQuery({
    queryKey: queryKeys.suppliers.lists(),
    queryFn: () => suppliersApi.getAll(),
  });

  // Get contacts for each supplier
  const suppliersWithContacts = suppliers?.filter((s) => s.is_active) || [];

  if (suppliersLoading) {
    return <Stack gap="md"><Title order={2}>Contacts</Title><Skeleton height={400} /></Stack>;
  }

  // For now, show suppliers that can have contacts
  // In a real implementation, we'd query all contacts across suppliers
  const filteredSuppliers = suppliersWithContacts.filter((s) =>
    search === '' ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.phone?.includes(search)
  );

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Contacts</Title>
      </Group>

      <Paper p="md" radius="md">
        <TextInput
          placeholder="Search contacts..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
      </Paper>

      <Text size="sm" c="dimmed">
        Showing {filteredSuppliers.length} suppliers with contact information.
        Click on a supplier to manage detailed contacts.
      </Text>

      {filteredSuppliers.length > 0 ? (
        <Paper radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Category</Table.Th>
                <Table.Th>Location</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Phone</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filteredSuppliers.map((supplier) => (
                <Table.Tr key={supplier.id}>
                  <Table.Td>
                    <Text component={Link} to={`/suppliers/${supplier.id}`} size="sm" fw={500} c="blue" style={{ textDecoration: 'none' }}>
                      {supplier.name}
                    </Text>
                    {supplier.name_zh && <Text size="xs" c="dimmed">{supplier.name_zh}</Text>}
                  </Table.Td>
                  <Table.Td><Badge size="sm" variant="light">{supplier.category.split(' ')[0]}</Badge></Table.Td>
                  <Table.Td><Text size="sm">{supplier.city}, {supplier.province}</Text></Table.Td>
                  <Table.Td>
                    {supplier.email ? (
                      <Group gap={4}>
                        <IconMail size={14} />
                        <Text size="sm">{supplier.email}</Text>
                      </Group>
                    ) : <Text size="sm" c="dimmed">-</Text>}
                  </Table.Td>
                  <Table.Td>
                    {supplier.phone ? (
                      <Group gap={4}>
                        <IconPhone size={14} />
                        <Text size="sm">{supplier.phone}</Text>
                      </Group>
                    ) : <Text size="sm" c="dimmed">-</Text>}
                  </Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                      {supplier.email && (
                        <Tooltip label="Send email">
                          <ActionIcon component="a" href={`mailto:${supplier.email}`} variant="subtle" size="sm">
                            <IconMail size={14} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                      {supplier.phone && (
                        <Tooltip label="Call">
                          <ActionIcon component="a" href={`tel:${supplier.phone}`} variant="subtle" size="sm">
                            <IconPhone size={14} />
                          </ActionIcon>
                        </Tooltip>
                      )}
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
              <ThemeIcon size="xl" variant="light" color="gray"><IconAddressBook size={24} /></ThemeIcon>
              <Text c="dimmed">No contacts found</Text>
            </Stack>
          </Center>
        </Paper>
      )}
    </Stack>
  );
}

export default ContactsPage;
