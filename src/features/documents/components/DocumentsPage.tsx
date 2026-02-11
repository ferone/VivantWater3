import { useState, useEffect } from 'react';
import { Stack, Title, Paper, Text, Group, Badge, Center, ThemeIcon, SimpleGrid, Card, Button, Modal, FileInput, Select, TextInput, Table, ActionIcon, Tooltip } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconFileText, IconUpload, IconFolder, IconDownload, IconTrash, IconEye } from '@tabler/icons-react';
import { DocumentType } from '../../../types';

interface UploadedDocument {
  id: string;
  name: string;
  type: DocumentType;
  size: number;
  uploadedAt: string;
  linkedSupplierId?: string;
  linkedAssetId?: string;
  dataUrl?: string;
}

const STORAGE_KEY = 'vw2_documents';

const documentCategories = [
  { type: DocumentType.DATASHEET, label: 'Datasheets', icon: IconFileText, color: 'blue', description: 'Product specifications and technical data' },
  { type: DocumentType.CERTIFICATE, label: 'Certificates', icon: IconFileText, color: 'green', description: 'Quality certifications and compliance documents' },
  { type: DocumentType.CATALOG, label: 'Catalogs', icon: IconFolder, color: 'orange', description: 'Product catalogs and brochures' },
  { type: DocumentType.MANUAL, label: 'Manuals', icon: IconFileText, color: 'cyan', description: 'Installation and operation manuals' },
  { type: DocumentType.QUOTE, label: 'Quotes', icon: IconFileText, color: 'violet', description: 'Price quotations from suppliers' },
  { type: DocumentType.CONTRACT, label: 'Contracts', icon: IconFileText, color: 'red', description: 'Supplier contracts and agreements' },
];

export function DocumentsPage() {
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [opened, { open, close }] = useDisclosure(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<DocumentType>(DocumentType.DATASHEET);
  const [uploadDescription, setUploadDescription] = useState('');

  // Load documents from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setDocuments(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse stored documents:', e);
      }
    }
  }, []);

  // Save documents to localStorage
  const saveDocuments = (docs: UploadedDocument[]) => {
    setDocuments(docs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  };

  const handleUpload = async () => {
    if (!uploadFile) {
      notifications.show({ message: 'Please select a file to upload', color: 'red' });
      return;
    }

    // Read file as data URL for local storage
    const reader = new FileReader();
    reader.onload = () => {
      const newDoc: UploadedDocument = {
        id: `doc-${Date.now()}`,
        name: uploadFile.name,
        type: uploadType,
        size: uploadFile.size,
        uploadedAt: new Date().toISOString(),
        dataUrl: reader.result as string,
      };

      saveDocuments([...documents, newDoc]);
      notifications.show({ message: `"${uploadFile.name}" uploaded successfully`, color: 'green' });

      // Reset form
      setUploadFile(null);
      setUploadType(DocumentType.DATASHEET);
      setUploadDescription('');
      close();
    };
    reader.readAsDataURL(uploadFile);
  };

  const handleDelete = (docId: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      const updated = documents.filter(d => d.id !== docId);
      saveDocuments(updated);
      notifications.show({ message: 'Document deleted', color: 'green' });
    }
  };

  const handleDownload = (doc: UploadedDocument) => {
    if (doc.dataUrl) {
      const a = document.createElement('a');
      a.href = doc.dataUrl;
      a.download = doc.name;
      a.click();
    }
  };

  const handleView = (doc: UploadedDocument) => {
    if (doc.dataUrl) {
      window.open(doc.dataUrl, '_blank');
    }
  };

  const getDocumentCount = (type: DocumentType) => {
    return documents.filter(d => d.type === type).length;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>Documents</Title>
        <Button leftSection={<IconUpload size={16} />} onClick={open}>
          Upload Document
        </Button>
      </Group>

      <Paper p="md" radius="md">
        <Text size="sm" c="dimmed">
          Centralized document management for all supplier-related files. Store datasheets, certificates,
          catalogs, quotes, and contracts organized by type and linked to suppliers and assets.
        </Text>
      </Paper>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {documentCategories.map((cat) => {
          const Icon = cat.icon;
          const count = getDocumentCount(cat.type);
          return (
            <Card key={cat.type} padding="md" radius="md" withBorder>
              <Stack gap="sm">
                <Group>
                  <ThemeIcon size="lg" variant="light" color={cat.color}>
                    <Icon size={20} />
                  </ThemeIcon>
                  <div>
                    <Text fw={500}>{cat.label}</Text>
                    <Badge size="xs" variant="light" color={count > 0 ? cat.color : 'gray'}>
                      {count} file{count !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                </Group>
                <Text size="sm" c="dimmed">{cat.description}</Text>
              </Stack>
            </Card>
          );
        })}
      </SimpleGrid>

      {documents.length === 0 ? (
        <Paper p="xl" radius="md">
          <Center>
            <Stack align="center" gap="sm">
              <ThemeIcon size="xl" variant="light" color="gray">
                <IconFileText size={24} />
              </ThemeIcon>
              <Text c="dimmed">No documents uploaded yet</Text>
              <Text size="xs" c="dimmed">
                Upload documents to organize your supplier files. Documents can be linked to suppliers and assets.
              </Text>
              <Button variant="light" leftSection={<IconUpload size={16} />} mt="sm" onClick={open}>
                Upload Your First Document
              </Button>
            </Stack>
          </Center>
        </Paper>
      ) : (
        <Paper p="md" radius="md">
          <Title order={4} mb="md">All Documents ({documents.length})</Title>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>Size</Table.Th>
                <Table.Th>Uploaded</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {documents.map((doc) => (
                <Table.Tr key={doc.id}>
                  <Table.Td>
                    <Group gap="xs">
                      <IconFileText size={16} />
                      <Text size="sm">{doc.name}</Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge size="sm" variant="light">
                      {doc.type}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{formatFileSize(doc.size)}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{new Date(doc.uploadedAt).toLocaleDateString()}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <Tooltip label="View">
                        <ActionIcon variant="subtle" onClick={() => handleView(doc)}>
                          <IconEye size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Download">
                        <ActionIcon variant="subtle" onClick={() => handleDownload(doc)}>
                          <IconDownload size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Delete">
                        <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(doc.id)}>
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      )}

      {/* Upload Modal */}
      <Modal opened={opened} onClose={close} title="Upload Document" centered>
        <Stack gap="md">
          <FileInput
            label="Select File"
            placeholder="Choose a file to upload"
            value={uploadFile}
            onChange={setUploadFile}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
          />

          <Select
            label="Document Type"
            value={uploadType}
            onChange={(v) => v && setUploadType(v as DocumentType)}
            data={documentCategories.map(c => ({ value: c.type, label: c.label }))}
          />

          <TextInput
            label="Description (Optional)"
            placeholder="Brief description of the document"
            value={uploadDescription}
            onChange={(e) => setUploadDescription(e.target.value)}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="light" onClick={close}>Cancel</Button>
            <Button leftSection={<IconUpload size={16} />} onClick={handleUpload}>
              Upload
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

export default DocumentsPage;
