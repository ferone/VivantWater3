import { Stack, Title, Paper, Text, Group, Select, Button, Divider, Badge, SimpleGrid, ThemeIcon, Menu } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconSettings, IconPalette, IconDatabase, IconShield, IconDownload, IconTrash, IconFileTypePdf, IconFileSpreadsheet, IconChevronDown, IconFileExport } from '@tabler/icons-react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { usePreferencesStore } from '../../../lib/store';
import { isDemoMode } from '../../../lib/supabase';
import { collections } from '../../../lib/localDb';
import {
  exportSuppliersToPDF,
  exportAssetsToPDF,
  exportRiskAssessmentToPDF,
  exportAlternativesToPDF,
  exportSuppliersToExcel,
  exportAssetsToExcel,
  exportRiskProfilesToExcel,
  exportAlternativesToExcel,
  exportAllDataToExcel,
} from '../../../lib/exportUtils';

export function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme, defaultView, setDefaultView, tablePageSize, setTablePageSize } = usePreferencesStore();

  const handleExportData = () => {
    const data = {
      suppliers: localStorage.getItem('vw2_suppliers'),
      manufacturers: localStorage.getItem('vw2_manufacturers'),
      assets: localStorage.getItem('vw2_assets'),
      tasks: localStorage.getItem('vw2_tasks'),
      deals: localStorage.getItem('vw2_deals'),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vivantwater2-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    notifications.show({ message: 'Data exported successfully', color: 'green' });
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all local data? This cannot be undone.')) {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith('vw2_'));
      keys.forEach((k) => localStorage.removeItem(k));
      notifications.show({ message: 'Local data cleared', color: 'green' });
      window.location.reload();
    }
  };

  // Export handlers
  const handleExportSuppliersPDF = () => {
    const suppliers = collections.suppliers.findAll();
    exportSuppliersToPDF(suppliers, { title: 'Suppliers Report', subtitle: 'VivantWater2 - Supplier Database' });
    notifications.show({ message: 'Suppliers PDF exported', color: 'green' });
  };

  const handleExportAssetsPDF = () => {
    const assets = collections.assets.findAll();
    exportAssetsToPDF(assets, { title: 'Assets Report', subtitle: 'VivantWater2 - Asset Inventory' });
    notifications.show({ message: 'Assets PDF exported', color: 'green' });
  };

  const handleExportRiskPDF = () => {
    const assets = collections.assets.findAll();
    const riskProfiles = collections.riskProfiles.findAll();
    exportRiskAssessmentToPDF(assets, riskProfiles, { title: 'Risk Assessment Report' });
    notifications.show({ message: 'Risk Assessment PDF exported', color: 'green' });
  };

  const handleExportAlternativesPDF = () => {
    const links = collections.alternativeLinks.findAll();
    const suppliers = collections.suppliers.findAll();
    const assets = collections.assets.findAll();
    exportAlternativesToPDF(links, suppliers, assets, { title: 'Alternative Suppliers Matrix' });
    notifications.show({ message: 'Alternatives Matrix PDF exported', color: 'green' });
  };

  const handleExportSuppliersExcel = () => {
    const suppliers = collections.suppliers.findAll();
    exportSuppliersToExcel(suppliers);
    notifications.show({ message: 'Suppliers Excel exported', color: 'green' });
  };

  const handleExportAssetsExcel = () => {
    const assets = collections.assets.findAll();
    exportAssetsToExcel(assets);
    notifications.show({ message: 'Assets Excel exported', color: 'green' });
  };

  const handleExportRiskExcel = () => {
    const assets = collections.assets.findAll();
    const riskProfiles = collections.riskProfiles.findAll();
    exportRiskProfilesToExcel(assets, riskProfiles);
    notifications.show({ message: 'Risk Assessment Excel exported', color: 'green' });
  };

  const handleExportAlternativesExcel = () => {
    const links = collections.alternativeLinks.findAll();
    const suppliers = collections.suppliers.findAll();
    const assets = collections.assets.findAll();
    exportAlternativesToExcel(links, suppliers, assets);
    notifications.show({ message: 'Alternatives Matrix Excel exported', color: 'green' });
  };

  const handleExportAllExcel = () => {
    const suppliers = collections.suppliers.findAll();
    const assets = collections.assets.findAll();
    const manufacturers = collections.manufacturers.findAll();
    const riskProfiles = collections.riskProfiles.findAll();
    const alternatives = collections.alternativeLinks.findAll();
    exportAllDataToExcel(suppliers, assets, manufacturers, riskProfiles, alternatives);
    notifications.show({ message: 'Complete data Excel exported', color: 'green' });
  };

  return (
    <Stack gap="md">
      <Title order={2}>Settings</Title>

      {/* User Info */}
      <Paper p="md" radius="md">
        <Group justify="space-between">
          <Group>
            <ThemeIcon size="lg" variant="light">
              <IconShield size={20} />
            </ThemeIcon>
            <div>
              <Text fw={500}>{user?.full_name || 'User'}</Text>
              <Text size="sm" c="dimmed">{user?.email}</Text>
            </div>
          </Group>
          <Group>
            <Badge>{user?.role || 'viewer'}</Badge>
            {isDemoMode && <Badge color="yellow">Demo Mode</Badge>}
          </Group>
        </Group>
      </Paper>

      {/* Appearance */}
      <Paper p="md" radius="md">
        <Group mb="md">
          <ThemeIcon size="lg" variant="light" color="violet">
            <IconPalette size={20} />
          </ThemeIcon>
          <Title order={4}>Appearance</Title>
        </Group>

        <Stack gap="md">
          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Theme</Text>
              <Text size="xs" c="dimmed">Choose your preferred color scheme</Text>
            </div>
            <Select
              w={150}
              data={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'auto', label: 'System' },
              ]}
              value={theme}
              onChange={(v) => v && setTheme(v as 'light' | 'dark' | 'auto')}
            />
          </Group>

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Default View</Text>
              <Text size="xs" c="dimmed">Page shown after login</Text>
            </div>
            <Select
              w={150}
              data={[
                { value: 'dashboard', label: 'Dashboard' },
                { value: 'suppliers', label: 'Suppliers' },
                { value: 'assets', label: 'Assets' },
              ]}
              value={defaultView}
              onChange={(v) => v && setDefaultView(v as 'dashboard' | 'suppliers' | 'assets')}
            />
          </Group>

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Table Page Size</Text>
              <Text size="xs" c="dimmed">Items per page in tables</Text>
            </div>
            <Select
              w={150}
              data={[
                { value: '10', label: '10 items' },
                { value: '25', label: '25 items' },
                { value: '50', label: '50 items' },
                { value: '100', label: '100 items' },
              ]}
              value={tablePageSize.toString()}
              onChange={(v) => v && setTablePageSize(parseInt(v))}
            />
          </Group>
        </Stack>
      </Paper>

      {/* Export Reports */}
      <Paper p="md" radius="md">
        <Group mb="md">
          <ThemeIcon size="lg" variant="light" color="teal">
            <IconFileExport size={20} />
          </ThemeIcon>
          <Title order={4}>Export Reports</Title>
        </Group>

        <Stack gap="md">
          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Suppliers Report</Text>
              <Text size="xs" c="dimmed">Export supplier database with details</Text>
            </div>
            <Group gap="xs">
              <Button variant="light" color="red" leftSection={<IconFileTypePdf size={16} />} onClick={handleExportSuppliersPDF}>
                PDF
              </Button>
              <Button variant="light" color="green" leftSection={<IconFileSpreadsheet size={16} />} onClick={handleExportSuppliersExcel}>
                Excel
              </Button>
            </Group>
          </Group>

          <Divider />

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Assets Report</Text>
              <Text size="xs" c="dimmed">Export asset inventory and specifications</Text>
            </div>
            <Group gap="xs">
              <Button variant="light" color="red" leftSection={<IconFileTypePdf size={16} />} onClick={handleExportAssetsPDF}>
                PDF
              </Button>
              <Button variant="light" color="green" leftSection={<IconFileSpreadsheet size={16} />} onClick={handleExportAssetsExcel}>
                Excel
              </Button>
            </Group>
          </Group>

          <Divider />

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Risk Assessment</Text>
              <Text size="xs" c="dimmed">Export criticality and risk scores</Text>
            </div>
            <Group gap="xs">
              <Button variant="light" color="red" leftSection={<IconFileTypePdf size={16} />} onClick={handleExportRiskPDF}>
                PDF
              </Button>
              <Button variant="light" color="green" leftSection={<IconFileSpreadsheet size={16} />} onClick={handleExportRiskExcel}>
                Excel
              </Button>
            </Group>
          </Group>

          <Divider />

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Alternative Suppliers Matrix</Text>
              <Text size="xs" c="dimmed">Export asset-supplier mappings</Text>
            </div>
            <Group gap="xs">
              <Button variant="light" color="red" leftSection={<IconFileTypePdf size={16} />} onClick={handleExportAlternativesPDF}>
                PDF
              </Button>
              <Button variant="light" color="green" leftSection={<IconFileSpreadsheet size={16} />} onClick={handleExportAlternativesExcel}>
                Excel
              </Button>
            </Group>
          </Group>

          <Divider />

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Complete Export</Text>
              <Text size="xs" c="dimmed">Export all data to a single workbook</Text>
            </div>
            <Button variant="filled" color="blue" leftSection={<IconFileSpreadsheet size={16} />} onClick={handleExportAllExcel}>
              Export All (Excel)
            </Button>
          </Group>
        </Stack>
      </Paper>

      {/* Data Management */}
      <Paper p="md" radius="md">
        <Group mb="md">
          <ThemeIcon size="lg" variant="light" color="blue">
            <IconDatabase size={20} />
          </ThemeIcon>
          <Title order={4}>Data Management</Title>
        </Group>

        <Stack gap="md">
          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500}>Export Data</Text>
              <Text size="xs" c="dimmed">Download all your data as JSON</Text>
            </div>
            <Button variant="light" leftSection={<IconDownload size={16} />} onClick={handleExportData}>
              Export
            </Button>
          </Group>

          <Divider />

          <Group justify="space-between">
            <div>
              <Text size="sm" fw={500} c="red">Clear Local Data</Text>
              <Text size="xs" c="dimmed">Remove all locally stored data (demo mode only)</Text>
            </div>
            <Button
              variant="light"
              color="red"
              leftSection={<IconTrash size={16} />}
              onClick={handleClearData}
              disabled={!isDemoMode}
            >
              Clear Data
            </Button>
          </Group>
        </Stack>
      </Paper>

      {/* About */}
      <Paper p="md" radius="md">
        <Group mb="md">
          <ThemeIcon size="lg" variant="light" color="gray">
            <IconSettings size={20} />
          </ThemeIcon>
          <Title order={4}>About</Title>
        </Group>

        <SimpleGrid cols={2}>
          <div>
            <Text size="xs" c="dimmed">Application</Text>
            <Text size="sm">VivantWater2</Text>
          </div>
          <div>
            <Text size="xs" c="dimmed">Version</Text>
            <Text size="sm">1.0.0</Text>
          </div>
          <div>
            <Text size="xs" c="dimmed">Mode</Text>
            <Text size="sm">{isDemoMode ? 'Demo (Local Storage)' : 'Production (Supabase)'}</Text>
          </div>
          <div>
            <Text size="xs" c="dimmed">Organization</Text>
            <Text size="sm">Vivant Corporation</Text>
          </div>
        </SimpleGrid>
      </Paper>
    </Stack>
  );
}

export default SettingsPage;
