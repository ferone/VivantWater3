import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Stack,
  Group,
  Title,
  Text,
  Paper,
  Badge,
  Button,
  Tabs,
  Grid,
  Card,
  ThemeIcon,
  ActionIcon,
  Tooltip,
  Skeleton,
  Textarea,
  Modal,
  TextInput,
  Select,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconEdit,
  IconTrash,
  IconMapPin,
  IconPhone,
  IconMail,
  IconWorld,
  IconBuilding,
  IconCalendar,
  IconCertificate,
  IconUsers,
  IconHistory,
  IconFileText,
  IconNotes,
  IconPlus,
  IconTargetArrow,
} from '@tabler/icons-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { queryKeys } from '../../../lib/queryClient';
import { suppliersApi, contactsApi, interactionsApi, notesApi } from '../../../lib/api';
import type { Supplier, Contact, Interaction, Note } from '../../../types';
import { SupplierCategory, SupplierCategoryLabels, InteractionType } from '../../../types';

function SupplierInfo({ supplier }: { supplier: Supplier }) {
  const categoryColor = {
    [SupplierCategory.MEMBRANE]: 'blue',
    [SupplierCategory.PUMP]: 'green',
    [SupplierCategory.CHEMICAL]: 'orange',
    [SupplierCategory.SYSTEM]: 'violet',
    [SupplierCategory.ELECTRICAL]: 'yellow',
    [SupplierCategory.VALVE]: 'cyan',
  }[supplier.category] || 'gray';

  return (
    <Paper p="md" radius="md">
      <Stack gap="md">
        <Group justify="space-between">
          <Badge color={categoryColor} size="lg">
            {SupplierCategoryLabels[supplier.category] || supplier.category}
          </Badge>
          {supplier.is_verified && (
            <Badge color="green" variant="light">
              Verified
            </Badge>
          )}
        </Group>

        <Grid>
          <Grid.Col span={6}>
            <Stack gap="xs">
              <Group gap="xs">
                <IconMapPin size={14} color="gray" />
                <Text size="sm" c="dimmed">Location</Text>
              </Group>
              <Text size="sm">{supplier.city}, {supplier.province}</Text>
              {supplier.address && (
                <Text size="xs" c="dimmed">{supplier.address}</Text>
              )}
            </Stack>
          </Grid.Col>

          <Grid.Col span={6}>
            <Stack gap="xs">
              <Group gap="xs">
                <IconBuilding size={14} color="gray" />
                <Text size="sm" c="dimmed">Company Size</Text>
              </Group>
              <Text size="sm">{supplier.company_size || 'Not specified'}</Text>
            </Stack>
          </Grid.Col>

          <Grid.Col span={6}>
            <Stack gap="xs">
              <Group gap="xs">
                <IconCalendar size={14} color="gray" />
                <Text size="sm" c="dimmed">Established</Text>
              </Group>
              <Text size="sm">{supplier.year_established || 'Not specified'}</Text>
            </Stack>
          </Grid.Col>

          <Grid.Col span={6}>
            <Stack gap="xs">
              <Group gap="xs">
                <IconCertificate size={14} color="gray" />
                <Text size="sm" c="dimmed">Export Capabilities</Text>
              </Group>
              <Text size="sm">{supplier.export_capabilities ? 'Yes' : 'No'}</Text>
            </Stack>
          </Grid.Col>
        </Grid>

        <Stack gap="xs">
          <Text size="sm" c="dimmed">Contact</Text>
          <Group gap="md">
            {supplier.phone && (
              <Group gap="xs">
                <IconPhone size={14} />
                <Text size="sm">{supplier.phone}</Text>
              </Group>
            )}
            {supplier.email && (
              <Group gap="xs">
                <IconMail size={14} />
                <Text size="sm">{supplier.email}</Text>
              </Group>
            )}
            {supplier.website && (
              <Group gap="xs">
                <IconWorld size={14} />
                <Text
                  size="sm"
                  component="a"
                  href={supplier.website.startsWith('http') ? supplier.website : `https://${supplier.website}`}
                  target="_blank"
                  c="blue"
                >
                  {supplier.website}
                </Text>
              </Group>
            )}
          </Group>
        </Stack>

        {supplier.certifications.length > 0 && (
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Certifications</Text>
            <Group gap="xs">
              {supplier.certifications.map((cert) => (
                <Badge key={cert} variant="outline" size="sm">
                  {cert}
                </Badge>
              ))}
            </Group>
          </Stack>
        )}

        {supplier.products.length > 0 && (
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Products</Text>
            <Group gap="xs">
              {supplier.products.map((product) => (
                <Badge key={product} variant="light" size="sm">
                  {product}
                </Badge>
              ))}
            </Group>
          </Stack>
        )}

        {supplier.description && (
          <Stack gap="xs">
            <Text size="sm" c="dimmed">Description</Text>
            <Text size="sm">{supplier.description}</Text>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}

function ContactsTab({ supplierId }: { supplierId: string }) {
  const [opened, { open, close }] = useDisclosure(false);
  const queryClient = useQueryClient();

  const { data: contacts, isLoading } = useQuery({
    queryKey: queryKeys.suppliers.contacts(supplierId),
    queryFn: () => contactsApi.getBySupplier(supplierId),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Contact>) => contactsApi.create({
      ...data,
      supplier_id: supplierId,
      is_primary: false,
      is_active: true,
    } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.contacts(supplierId) });
      notifications.show({ message: 'Contact added', color: 'green' });
      close();
    },
  });

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    title: '',
    email: '',
    phone: '',
  });

  if (isLoading) {
    return <Skeleton height={200} />;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={500}>Contacts</Text>
        <Button size="xs" leftSection={<IconPlus size={14} />} onClick={open}>
          Add Contact
        </Button>
      </Group>

      {contacts && contacts.length > 0 ? (
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          {contacts.map((contact) => (
            <Card key={contact.id} padding="sm" radius="md" withBorder>
              <Group justify="space-between">
                <Stack gap={2}>
                  <Text fw={500} size="sm">
                    {contact.first_name} {contact.last_name}
                    {contact.is_primary && (
                      <Badge size="xs" ml="xs" color="blue">Primary</Badge>
                    )}
                  </Text>
                  {contact.title && <Text size="xs" c="dimmed">{contact.title}</Text>}
                </Stack>
              </Group>
              <Stack gap="xs" mt="sm">
                {contact.email && (
                  <Group gap="xs">
                    <IconMail size={12} />
                    <Text size="xs">{contact.email}</Text>
                  </Group>
                )}
                {contact.phone && (
                  <Group gap="xs">
                    <IconPhone size={12} />
                    <Text size="xs">{contact.phone}</Text>
                  </Group>
                )}
              </Stack>
            </Card>
          ))}
        </SimpleGrid>
      ) : (
        <Text c="dimmed" size="sm">No contacts added yet</Text>
      )}

      <Modal opened={opened} onClose={close} title="Add Contact">
        <Stack gap="md">
          <TextInput
            label="First Name"
            required
            value={formData.first_name}
            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
          />
          <TextInput
            label="Last Name"
            value={formData.last_name}
            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
          />
          <TextInput
            label="Title"
            placeholder="e.g., Sales Manager"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <TextInput
            label="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <TextInput
            label="Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={close}>Cancel</Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              loading={createMutation.isPending}
            >
              Add Contact
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

function InteractionsTab({ supplierId }: { supplierId: string }) {
  const [opened, { open, close }] = useDisclosure(false);
  const queryClient = useQueryClient();

  const { data: interactions, isLoading } = useQuery({
    queryKey: queryKeys.suppliers.interactions(supplierId),
    queryFn: () => interactionsApi.getBySupplier(supplierId),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Interaction>) => interactionsApi.create({
      ...data,
      supplier_id: supplierId,
      interaction_date: new Date().toISOString(),
      follow_up_required: false,
    } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.interactions(supplierId) });
      notifications.show({ message: 'Interaction logged', color: 'green' });
      close();
    },
  });

  const [formData, setFormData] = useState({
    interaction_type: InteractionType.EMAIL,
    subject: '',
    description: '',
  });

  if (isLoading) {
    return <Skeleton height={200} />;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={500}>Interaction History</Text>
        <Button size="xs" leftSection={<IconPlus size={14} />} onClick={open}>
          Log Interaction
        </Button>
      </Group>

      {interactions && interactions.length > 0 ? (
        <Stack gap="sm">
          {interactions.map((interaction) => (
            <Card key={interaction.id} padding="sm" radius="md" withBorder>
              <Group justify="space-between">
                <Group gap="xs">
                  <Badge size="sm" variant="light">
                    {interaction.interaction_type}
                  </Badge>
                  <Text size="sm" fw={500}>{interaction.subject || 'No subject'}</Text>
                </Group>
                <Text size="xs" c="dimmed">
                  {new Date(interaction.interaction_date).toLocaleDateString()}
                </Text>
              </Group>
              {interaction.description && (
                <Text size="xs" c="dimmed" mt="xs">
                  {interaction.description}
                </Text>
              )}
            </Card>
          ))}
        </Stack>
      ) : (
        <Text c="dimmed" size="sm">No interactions recorded yet</Text>
      )}

      <Modal opened={opened} onClose={close} title="Log Interaction">
        <Stack gap="md">
          <Select
            label="Type"
            data={Object.values(InteractionType).map((t) => ({ value: t, label: t.replace('_', ' ') }))}
            value={formData.interaction_type}
            onChange={(v) => setFormData({ ...formData, interaction_type: v as InteractionType })}
          />
          <TextInput
            label="Subject"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={close}>Cancel</Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              loading={createMutation.isPending}
            >
              Log Interaction
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

function NotesTab({ supplierId }: { supplierId: string }) {
  const [newNote, setNewNote] = useState('');
  const queryClient = useQueryClient();

  const { data: notes, isLoading } = useQuery({
    queryKey: queryKeys.notes.byEntity('supplier', supplierId),
    queryFn: () => notesApi.getByEntity('supplier', supplierId),
  });

  const createMutation = useMutation({
    mutationFn: (content: string) => notesApi.create({
      content,
      entity_type: 'supplier',
      entity_id: supplierId,
      is_pinned: false,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notes.byEntity('supplier', supplierId) });
      setNewNote('');
      notifications.show({ message: 'Note added', color: 'green' });
    },
  });

  if (isLoading) {
    return <Skeleton height={200} />;
  }

  return (
    <Stack gap="md">
      <Text fw={500}>Notes</Text>

      <Stack gap="xs">
        <Textarea
          placeholder="Add a note..."
          rows={2}
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
        />
        <Group justify="flex-end">
          <Button
            size="xs"
            disabled={!newNote.trim()}
            onClick={() => createMutation.mutate(newNote)}
            loading={createMutation.isPending}
          >
            Add Note
          </Button>
        </Group>
      </Stack>

      {notes && notes.length > 0 ? (
        <Stack gap="sm">
          {notes.map((note) => (
            <Card key={note.id} padding="sm" radius="md" withBorder>
              <Text size="sm">{note.content}</Text>
              <Text size="xs" c="dimmed" mt="xs">
                {new Date(note.created_at).toLocaleString()}
              </Text>
            </Card>
          ))}
        </Stack>
      ) : (
        <Text c="dimmed" size="sm">No notes yet</Text>
      )}
    </Stack>
  );
}

function ProfileTab({ supplierId }: { supplierId: string }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: queryKeys.suppliers.profile(supplierId),
    queryFn: () => suppliersApi.getProfile(supplierId),
  });

  const updateMutation = useMutation({
    mutationFn: (content: string) => suppliersApi.updateProfile(supplierId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.profile(supplierId) });
      setEditing(false);
      notifications.show({ message: 'Profile updated', color: 'green' });
    },
  });

  const handleEdit = () => {
    setContent(profile?.content || '');
    setEditing(true);
  };

  if (isLoading) {
    return <Skeleton height={300} />;
  }

  if (editing) {
    return (
      <Stack gap="md">
        <Group justify="space-between">
          <Text fw={500}>Edit Profile (Markdown)</Text>
          <Group gap="xs">
            <Button variant="default" size="xs" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button
              size="xs"
              onClick={() => updateMutation.mutate(content)}
              loading={updateMutation.isPending}
            >
              Save
            </Button>
          </Group>
        </Group>
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={15}
          placeholder="Write supplier profile in Markdown..."
          styles={{ input: { fontFamily: 'monospace' } }}
        />
      </Stack>
    );
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={500}>Supplier Profile</Text>
        <Button size="xs" variant="light" leftSection={<IconEdit size={14} />} onClick={handleEdit}>
          Edit
        </Button>
      </Group>

      {profile?.content ? (
        <Paper p="md" radius="md" withBorder>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {profile.content}
          </ReactMarkdown>
        </Paper>
      ) : (
        <Text c="dimmed" size="sm">No detailed profile yet. Click Edit to add one.</Text>
      )}
    </Stack>
  );
}

export function SupplierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: supplier, isLoading, error } = useQuery({
    queryKey: queryKeys.suppliers.detail(id!),
    queryFn: () => suppliersApi.getById(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => suppliersApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.suppliers.all });
      notifications.show({ message: 'Supplier deleted', color: 'green' });
      navigate('/suppliers');
    },
  });

  if (isLoading) {
    return (
      <Stack gap="md">
        <Skeleton height={40} width={300} />
        <Skeleton height={300} />
      </Stack>
    );
  }

  if (error || !supplier) {
    return (
      <Stack gap="md">
        <Button
          component={Link}
          to="/suppliers"
          variant="subtle"
          leftSection={<IconArrowLeft size={16} />}
        >
          Back to Suppliers
        </Button>
        <Text c="red">Supplier not found</Text>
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
            to="/suppliers"
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
          >
            Back
          </Button>
          <Stack gap={0}>
            <Title order={2}>{supplier.name}</Title>
            {supplier.name_zh && (
              <Text size="sm" c="dimmed">{supplier.name_zh}</Text>
            )}
          </Stack>
        </Group>
        <Group>
          <Button
            component={Link}
            to={`/suppliers/${id}/edit`}
            variant="light"
            leftSection={<IconEdit size={16} />}
          >
            Edit
          </Button>
          <Button
            color="red"
            variant="light"
            leftSection={<IconTrash size={16} />}
            onClick={() => {
              if (confirm('Are you sure you want to delete this supplier?')) {
                deleteMutation.mutate();
              }
            }}
            loading={deleteMutation.isPending}
          >
            Delete
          </Button>
        </Group>
      </Group>

      {/* Content */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <SupplierInfo supplier={supplier} />
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 8 }}>
          <Paper p="md" radius="md">
            <Tabs defaultValue="profile">
              <Tabs.List>
                <Tabs.Tab value="profile" leftSection={<IconFileText size={14} />}>
                  Profile
                </Tabs.Tab>
                <Tabs.Tab value="contacts" leftSection={<IconUsers size={14} />}>
                  Contacts
                </Tabs.Tab>
                <Tabs.Tab value="interactions" leftSection={<IconHistory size={14} />}>
                  Interactions
                </Tabs.Tab>
                <Tabs.Tab value="notes" leftSection={<IconNotes size={14} />}>
                  Notes
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="profile" pt="md">
                <ProfileTab supplierId={id!} />
              </Tabs.Panel>

              <Tabs.Panel value="contacts" pt="md">
                <ContactsTab supplierId={id!} />
              </Tabs.Panel>

              <Tabs.Panel value="interactions" pt="md">
                <InteractionsTab supplierId={id!} />
              </Tabs.Panel>

              <Tabs.Panel value="notes" pt="md">
                <NotesTab supplierId={id!} />
              </Tabs.Panel>
            </Tabs>
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

// Need to import SimpleGrid
import { SimpleGrid } from '@mantine/core';

export default SupplierDetailPage;
