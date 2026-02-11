import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

// ============================================
// UI STATE STORE
// ============================================

interface UIState {
  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;

  // Supplier filters
  supplierFilters: {
    category: string;
    province: string;
    search: string;
  };

  // Asset filters
  assetFilters: {
    category: string;
    search: string;
    minRiskScore: number | null;
  };

  // Selected items
  selectedSupplierId: string | null;
  selectedAssetId: string | null;

  // Map
  mapCenter: { lat: number; lng: number };
  mapZoom: number;

  // Actions
  toggleSidebar: () => void;
  toggleSidebarCollapsed: () => void;
  setSupplierFilters: (filters: Partial<UIState['supplierFilters']>) => void;
  setAssetFilters: (filters: Partial<UIState['assetFilters']>) => void;
  setSelectedSupplier: (id: string | null) => void;
  setSelectedAsset: (id: string | null) => void;
  setMapView: (center: { lat: number; lng: number }, zoom: number) => void;
  resetFilters: () => void;
}

export const useUIStore = create<UIState>()(
  immer((set) => ({
    // Initial state
    sidebarOpen: true,
    sidebarCollapsed: false,

    supplierFilters: {
      category: 'all',
      province: 'all',
      search: '',
    },

    assetFilters: {
      category: 'all',
      search: '',
      minRiskScore: null,
    },

    selectedSupplierId: null,
    selectedAssetId: null,

    // Default to China center
    mapCenter: { lat: 31.2, lng: 121.5 },
    mapZoom: 6,

    // Actions
    toggleSidebar: () =>
      set((state) => {
        state.sidebarOpen = !state.sidebarOpen;
      }),

    toggleSidebarCollapsed: () =>
      set((state) => {
        state.sidebarCollapsed = !state.sidebarCollapsed;
      }),

    setSupplierFilters: (filters) =>
      set((state) => {
        Object.assign(state.supplierFilters, filters);
      }),

    setAssetFilters: (filters) =>
      set((state) => {
        Object.assign(state.assetFilters, filters);
      }),

    setSelectedSupplier: (id) =>
      set((state) => {
        state.selectedSupplierId = id;
      }),

    setSelectedAsset: (id) =>
      set((state) => {
        state.selectedAssetId = id;
      }),

    setMapView: (center, zoom) =>
      set((state) => {
        state.mapCenter = center;
        state.mapZoom = zoom;
      }),

    resetFilters: () =>
      set((state) => {
        state.supplierFilters = { category: 'all', province: 'all', search: '' };
        state.assetFilters = { category: 'all', search: '', minRiskScore: null };
      }),
  }))
);

// ============================================
// USER PREFERENCES STORE (Persisted)
// ============================================

interface PreferencesState {
  theme: 'light' | 'dark' | 'auto';
  defaultView: 'dashboard' | 'suppliers' | 'assets';
  tablePageSize: number;
  favoriteSuppliers: string[];
  favoriteAssets: string[];

  // Actions
  setTheme: (theme: PreferencesState['theme']) => void;
  setDefaultView: (view: PreferencesState['defaultView']) => void;
  setTablePageSize: (size: number) => void;
  toggleFavoriteSupplier: (id: string) => void;
  toggleFavoriteAsset: (id: string) => void;
  isFavoriteSupplier: (id: string) => boolean;
  isFavoriteAsset: (id: string) => boolean;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      theme: 'dark',
      defaultView: 'dashboard',
      tablePageSize: 25,
      favoriteSuppliers: [],
      favoriteAssets: [],

      // Actions
      setTheme: (theme) =>
        set((state) => {
          state.theme = theme;
        }),

      setDefaultView: (view) =>
        set((state) => {
          state.defaultView = view;
        }),

      setTablePageSize: (size) =>
        set((state) => {
          state.tablePageSize = size;
        }),

      toggleFavoriteSupplier: (id) =>
        set((state) => {
          const index = state.favoriteSuppliers.indexOf(id);
          if (index === -1) {
            state.favoriteSuppliers.push(id);
          } else {
            state.favoriteSuppliers.splice(index, 1);
          }
        }),

      toggleFavoriteAsset: (id) =>
        set((state) => {
          const index = state.favoriteAssets.indexOf(id);
          if (index === -1) {
            state.favoriteAssets.push(id);
          } else {
            state.favoriteAssets.splice(index, 1);
          }
        }),

      isFavoriteSupplier: (id) => get().favoriteSuppliers.includes(id),

      isFavoriteAsset: (id) => get().favoriteAssets.includes(id),
    })),
    {
      name: 'vw2-preferences',
      partialize: (state) => ({
        theme: state.theme,
        defaultView: state.defaultView,
        tablePageSize: state.tablePageSize,
        favoriteSuppliers: state.favoriteSuppliers,
        favoriteAssets: state.favoriteAssets,
      }),
    }
  )
);
