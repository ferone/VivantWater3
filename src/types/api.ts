// ============================================
// API TYPES - Request/Response shapes
// ============================================

import type { Supplier, Asset, Manufacturer, Contact, Task, Deal, PriceList, Document } from './database';

// ============================================
// GENERIC API TYPES
// ============================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
}

// ============================================
// QUERY PARAMS
// ============================================

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface SortParams {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SupplierFilters {
  category?: string;
  province?: string;
  city?: string;
  search?: string;
  isVerified?: boolean;
  isActive?: boolean;
}

export interface AssetFilters {
  category?: string;
  manufacturer?: string;
  search?: string;
  minRiskScore?: number;
  maxRiskScore?: number;
  isActive?: boolean;
}

export interface TaskFilters {
  status?: string;
  priority?: string;
  taskType?: string;
  assignedTo?: string;
  supplierId?: string;
  dueBefore?: string;
  dueAfter?: string;
}

export interface DealFilters {
  stage?: string;
  supplierId?: string;
  ownerId?: string;
  minValue?: number;
  maxValue?: number;
}

export interface InteractionFilters {
  supplierId?: string;
  contactId?: string;
  interactionType?: string;
  dateFrom?: string;
  dateTo?: string;
}

// ============================================
// CREATE/UPDATE PAYLOADS
// ============================================

export type CreateSupplierPayload = Omit<Supplier, 'id' | 'created_at' | 'updated_at' | 'created_by'>;
export type UpdateSupplierPayload = Partial<CreateSupplierPayload>;

export type CreateAssetPayload = Omit<Asset, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'original_manufacturer' | 'risk_profile' | 'consumable' | 'alternatives'>;
export type UpdateAssetPayload = Partial<CreateAssetPayload>;

export type CreateManufacturerPayload = Omit<Manufacturer, 'id' | 'created_at' | 'updated_at'>;
export type UpdateManufacturerPayload = Partial<CreateManufacturerPayload>;

export type CreateContactPayload = Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'supplier'>;
export type UpdateContactPayload = Partial<CreateContactPayload>;

export type CreateTaskPayload = Omit<Task, 'id' | 'created_at' | 'updated_at' | 'completed_at' | 'supplier' | 'asset' | 'contact' | 'assigned_to_user' | 'created_by_user'>;
export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export type CreateDealPayload = Omit<Deal, 'id' | 'created_at' | 'updated_at' | 'supplier' | 'owner'>;
export type UpdateDealPayload = Partial<CreateDealPayload>;

export type CreatePriceListPayload = Omit<PriceList, 'id' | 'created_at' | 'updated_at' | 'supplier' | 'items'>;
export type UpdatePriceListPayload = Partial<CreatePriceListPayload>;

export type CreateDocumentPayload = Omit<Document, 'id' | 'created_at' | 'updated_at' | 'uploaded_by'>;
export type UpdateDocumentPayload = Partial<CreateDocumentPayload>;

// ============================================
// DASHBOARD DATA
// ============================================

export interface DashboardSummary {
  totalSuppliers: number;
  totalAssets: number;
  criticalAssets: number;
  highRiskAssets: number;
  pendingValidations: number;
  approvedValidations: number;
  openTasks: number;
  overdueTasks: number;
  activeDeals: number;
  totalDealValue: number;
  lowStockItems: number;
}

export interface RiskMatrixData {
  assetId: string;
  assetName: string;
  tagId: string;
  criticalityScore: number;
  leadTimeWeeks: number;
  riskScore: number;
  hasValidatedAlternative: boolean;
}

export interface ValidationSummary {
  notStarted: number;
  inProgress: number;
  testing: number;
  approved: number;
  rejected: number;
}

export interface RecentActivity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  userId: string;
  userName: string;
  timestamp: string;
}

// ============================================
// CRM ANALYTICS
// ============================================

export interface PipelineSummary {
  stage: string;
  count: number;
  totalValue: number;
}

export interface SupplierActivity {
  supplierId: string;
  supplierName: string;
  interactionCount: number;
  lastInteraction?: string;
  openTasks: number;
  activeDeals: number;
}
