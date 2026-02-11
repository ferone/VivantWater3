import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

// Query keys factory
export const queryKeys = {
  // Suppliers
  suppliers: {
    all: ['suppliers'] as const,
    lists: () => [...queryKeys.suppliers.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.suppliers.lists(), filters] as const,
    details: () => [...queryKeys.suppliers.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.suppliers.details(), id] as const,
    profile: (id: string) => [...queryKeys.suppliers.detail(id), 'profile'] as const,
    datasheets: (id: string) => [...queryKeys.suppliers.detail(id), 'datasheets'] as const,
    contacts: (id: string) => [...queryKeys.suppliers.detail(id), 'contacts'] as const,
    interactions: (id: string) => [...queryKeys.suppliers.detail(id), 'interactions'] as const,
    deals: (id: string) => [...queryKeys.suppliers.detail(id), 'deals'] as const,
  },

  // Manufacturers
  manufacturers: {
    all: ['manufacturers'] as const,
    lists: () => [...queryKeys.manufacturers.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.manufacturers.lists(), filters] as const,
    details: () => [...queryKeys.manufacturers.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.manufacturers.details(), id] as const,
  },

  // Assets
  assets: {
    all: ['assets'] as const,
    lists: () => [...queryKeys.assets.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.assets.lists(), filters] as const,
    details: () => [...queryKeys.assets.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.assets.details(), id] as const,
    riskProfile: (id: string) => [...queryKeys.assets.detail(id), 'risk'] as const,
    consumable: (id: string) => [...queryKeys.assets.detail(id), 'consumable'] as const,
    alternatives: (id: string) => [...queryKeys.assets.detail(id), 'alternatives'] as const,
  },

  // CRM
  contacts: {
    all: ['contacts'] as const,
    lists: () => [...queryKeys.contacts.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.contacts.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.contacts.all, 'detail', id] as const,
  },

  interactions: {
    all: ['interactions'] as const,
    lists: () => [...queryKeys.interactions.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.interactions.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.interactions.all, 'detail', id] as const,
  },

  tasks: {
    all: ['tasks'] as const,
    lists: () => [...queryKeys.tasks.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.tasks.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.tasks.all, 'detail', id] as const,
    myTasks: (userId: string) => [...queryKeys.tasks.all, 'my', userId] as const,
    overdue: () => [...queryKeys.tasks.all, 'overdue'] as const,
  },

  deals: {
    all: ['deals'] as const,
    lists: () => [...queryKeys.deals.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.deals.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.deals.all, 'detail', id] as const,
    pipeline: () => [...queryKeys.deals.all, 'pipeline'] as const,
  },

  // Prices
  priceLists: {
    all: ['priceLists'] as const,
    lists: () => [...queryKeys.priceLists.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.priceLists.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.priceLists.all, 'detail', id] as const,
    bySupplier: (supplierId: string) => [...queryKeys.priceLists.all, 'supplier', supplierId] as const,
  },

  // Inventory
  inventory: {
    all: ['inventory'] as const,
    transactions: (assetId: string) => [...queryKeys.inventory.all, 'transactions', assetId] as const,
    policy: (assetId: string) => [...queryKeys.inventory.all, 'policy', assetId] as const,
    alerts: () => [...queryKeys.inventory.all, 'alerts'] as const,
  },

  // Documents
  documents: {
    all: ['documents'] as const,
    lists: () => [...queryKeys.documents.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.documents.lists(), filters] as const,
    byEntity: (entityType: string, entityId: string) => [...queryKeys.documents.all, entityType, entityId] as const,
  },

  // Notes
  notes: {
    all: ['notes'] as const,
    byEntity: (entityType: string, entityId: string) => [...queryKeys.notes.all, entityType, entityId] as const,
  },

  // Dashboard
  dashboard: {
    all: ['dashboard'] as const,
    summary: () => [...queryKeys.dashboard.all, 'summary'] as const,
    riskMatrix: () => [...queryKeys.dashboard.all, 'riskMatrix'] as const,
    recentActivity: () => [...queryKeys.dashboard.all, 'recentActivity'] as const,
    validationSummary: () => [...queryKeys.dashboard.all, 'validationSummary'] as const,
  },

  // User
  user: {
    current: () => ['user', 'current'] as const,
    favorites: (userId: string) => ['user', 'favorites', userId] as const,
    preferences: (userId: string) => ['user', 'preferences', userId] as const,
  },
};
