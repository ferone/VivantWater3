import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Stack, Title, Paper, Table, Badge, Button, Modal, TextInput, Textarea, Select, Group, ActionIcon, Skeleton, Center, ThemeIcon, Text, Checkbox } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconEdit, IconTrash, IconCalendarEvent, IconCheck } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { queryKeys } from '../../../lib/queryClient';
import { tasksApi, suppliersApi } from '../../../lib/api';
import type { Task } from '../../../types';
import { TaskType, TaskPriority, TaskStatus, TaskPriorityColors } from '../../../types';

export function TasksPage() {
  const [opened, { open, close }] = useDisclosure(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const queryClient = useQueryClient();

  const { data: tasks, isLoading } = useQuery({
    queryKey: queryKeys.tasks.list({ status: statusFilter !== 'all' ? statusFilter : undefined }),
    queryFn: () => tasksApi.getAll(statusFilter !== 'all' ? { status: statusFilter } : undefined),
  });

  const { data: suppliers } = useQuery({
    queryKey: queryKeys.suppliers.lists(),
    queryFn: () => suppliersApi.getAll(),
  });

  const form = useForm({
    initialValues: {
      title: '', description: '', task_type: TaskType.FOLLOW_UP,
      priority: TaskPriority.MEDIUM, supplier_id: '', due_date: null as Date | null,
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: typeof form.values) => tasksApi.create({
      ...values,
      due_date: values.due_date?.toISOString().split('T')[0],
      status: TaskStatus.PENDING,
      supplier_id: values.supplier_id || undefined,
    } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      notifications.show({ message: 'Task created', color: 'green' });
      close();
      form.reset();
    },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => tasksApi.complete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      notifications.show({ message: 'Task completed', color: 'green' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      notifications.show({ message: 'Task deleted', color: 'green' });
    },
  });

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED: return 'green';
      case TaskStatus.IN_PROGRESS: return 'blue';
      case TaskStatus.CANCELLED: return 'gray';
      default: return 'yellow';
    }
  };

  const isOverdue = (task: Task) => {
    if (task.status === TaskStatus.COMPLETED || !task.due_date) return false;
    return new Date(task.due_date) < new Date();
  };

  if (isLoading) {
    return <Stack gap="md"><Title order={2}>Tasks</Title><Skeleton height={400} /></Stack>;
  }

  const sortedTasks = [...(tasks || [])].sort((a, b) => {
    // Incomplete first, then by due date
    if (a.status === TaskStatus.COMPLETED && b.status !== TaskStatus.COMPLETED) return 1;
    if (a.status !== TaskStatus.COMPLETED && b.status === TaskStatus.COMPLETED) return -1;
    if (a.due_date && b.due_date) return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    return 0;
  });

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Tasks</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={() => { setEditingId(null); form.reset(); open(); }}>
          Add Task
        </Button>
      </Group>

      <Paper p="md" radius="md">
        <Group>
          <Select
            placeholder="Filter by status"
            data={[
              { value: 'all', label: 'All Tasks' },
              ...Object.values(TaskStatus).map((s) => ({ value: s, label: s.replace('_', ' ') })),
            ]}
            value={statusFilter}
            onChange={(v) => setStatusFilter(v || 'all')}
            w={180}
          />
          <Badge color="yellow">{tasks?.filter((t) => t.status === TaskStatus.PENDING).length || 0} Pending</Badge>
          <Badge color="red">{tasks?.filter((t) => isOverdue(t)).length || 0} Overdue</Badge>
        </Group>
      </Paper>

      {sortedTasks.length > 0 ? (
        <Paper radius="md">
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th w={40}></Table.Th>
                <Table.Th>Task</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>Priority</Table.Th>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Due Date</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {sortedTasks.map((task) => (
                <Table.Tr key={task.id} style={{ opacity: task.status === TaskStatus.COMPLETED ? 0.6 : 1 }}>
                  <Table.Td>
                    <Checkbox
                      checked={task.status === TaskStatus.COMPLETED}
                      onChange={() => task.status !== TaskStatus.COMPLETED && completeMutation.mutate(task.id)}
                      disabled={task.status === TaskStatus.COMPLETED}
                    />
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500} td={task.status === TaskStatus.COMPLETED ? 'line-through' : undefined}>
                      {task.title}
                    </Text>
                    {task.description && <Text size="xs" c="dimmed" lineClamp={1}>{task.description}</Text>}
                  </Table.Td>
                  <Table.Td><Badge size="sm" variant="outline">{task.task_type.replace('_', ' ')}</Badge></Table.Td>
                  <Table.Td><Badge size="sm" color={TaskPriorityColors[task.priority]}>{task.priority}</Badge></Table.Td>
                  <Table.Td>
                    {task.supplier ? (
                      <Text component={Link} to={`/suppliers/${task.supplier_id}`} size="sm" c="blue" style={{ textDecoration: 'none' }}>
                        {task.supplier.name}
                      </Text>
                    ) : <Text size="sm" c="dimmed">-</Text>}
                  </Table.Td>
                  <Table.Td>
                    {task.due_date ? (
                      <Text size="sm" c={isOverdue(task) ? 'red' : undefined} fw={isOverdue(task) ? 500 : undefined}>
                        {new Date(task.due_date).toLocaleDateString()}
                      </Text>
                    ) : <Text size="sm" c="dimmed">-</Text>}
                  </Table.Td>
                  <Table.Td><Badge size="sm" color={getStatusColor(task.status)}>{task.status.replace('_', ' ')}</Badge></Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                      {task.status !== TaskStatus.COMPLETED && (
                        <ActionIcon variant="subtle" size="sm" color="green" onClick={() => completeMutation.mutate(task.id)}>
                          <IconCheck size={14} />
                        </ActionIcon>
                      )}
                      <ActionIcon variant="subtle" size="sm" color="red" onClick={() => confirm('Delete?') && deleteMutation.mutate(task.id)}>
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
              <ThemeIcon size="xl" variant="light" color="gray"><IconCalendarEvent size={24} /></ThemeIcon>
              <Text c="dimmed">No tasks found</Text>
            </Stack>
          </Center>
        </Paper>
      )}

      <Modal opened={opened} onClose={() => { close(); setEditingId(null); form.reset(); }} title="Add Task">
        <form onSubmit={form.onSubmit((v) => createMutation.mutate(v))}>
          <Stack gap="md">
            <TextInput label="Title" required {...form.getInputProps('title')} />
            <Textarea label="Description" rows={2} {...form.getInputProps('description')} />
            <Select label="Type" data={Object.values(TaskType).map((t) => ({ value: t, label: t.replace('_', ' ') }))} {...form.getInputProps('task_type')} />
            <Select label="Priority" data={Object.values(TaskPriority).map((p) => ({ value: p, label: p }))} {...form.getInputProps('priority')} />
            <Select label="Related Supplier" data={suppliers?.map((s) => ({ value: s.id, label: s.name })) || []} clearable searchable {...form.getInputProps('supplier_id')} />
            <DateInput label="Due Date" {...form.getInputProps('due_date')} />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => { close(); setEditingId(null); }}>Cancel</Button>
              <Button type="submit" loading={createMutation.isPending}>Create</Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}

export default TasksPage;
