// ============================================
// ENUMS - Matching database schema
// ============================================

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  EDITOR = 'editor',
  VIEWER = 'viewer',
}

export enum SupplierCategory {
  MEMBRANE = 'RO Membrane & Cartridge',
  PUMP = 'High-Pressure Pump & Components',
  CHEMICAL = 'Chemical & Consumables',
  SYSTEM = 'Full System & Turnkey Solutions',
  ELECTRICAL = 'Electrical & Automation',
  VALVE = 'Valves & Flow Control',
}

export enum CompanySize {
  SMALL = 'Small (1-50 employees)',
  MEDIUM = 'Medium (51-200 employees)',
  LARGE = 'Large (201-1000 employees)',
  ENTERPRISE = 'Enterprise (1000+ employees)',
}

export enum ManufacturerCategory {
  PUMP = 'PUMP',
  MEMBRANE = 'MEMBRANE',
  VFD = 'VFD',
  ERD = 'ERD',
  VALVE = 'VALVE',
  ELECTRICAL = 'ELECTRICAL',
  GENSET = 'GENSET',
  FILTER = 'FILTER',
  INSTRUMENTATION = 'INSTRUMENTATION',
}

export enum AssetCategory {
  INTAKE_PUMP = 'INTAKE_PUMP',
  FILTRATE_PUMP = 'FILTRATE_PUMP',
  HIGH_PRESSURE_PUMP = 'HIGH_PRESSURE_PUMP',
  BOOSTER_PUMP = 'BOOSTER_PUMP',
  PRODUCT_PUMP = 'PRODUCT_PUMP',
  DOSING_PUMP = 'DOSING_PUMP',
  UF_MODULE = 'UF_MODULE',
  RO_MEMBRANE = 'RO_MEMBRANE',
  FILTER_CARTRIDGE = 'FILTER_CARTRIDGE',
  SELF_CLEANING_FILTER = 'SELF_CLEANING_FILTER',
  DISC_FILTER = 'DISC_FILTER',
  VFD = 'VFD',
  SWITCHGEAR = 'SWITCHGEAR',
  ERD = 'ERD',
  VALVE = 'VALVE',
  AIR_SYSTEM = 'AIR_SYSTEM',
  GENSET = 'GENSET',
  CHEMICAL = 'CHEMICAL',
}

export enum CriticalityLevel {
  CRITICAL = 'Critical',
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum ValidationStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  TESTING = 'TESTING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum ConsumptionUnit {
  PER_DAY = 'PER_DAY',
  PER_WEEK = 'PER_WEEK',
  PER_MONTH = 'PER_MONTH',
  PER_YEAR = 'PER_YEAR',
  PER_CYCLE = 'PER_CYCLE',
}

export enum DocumentType {
  DATASHEET = 'DATASHEET',
  CERTIFICATE = 'CERTIFICATE',
  CATALOG = 'CATALOG',
  MANUAL = 'MANUAL',
  QUOTE = 'QUOTE',
  INVOICE = 'INVOICE',
  CONTRACT = 'CONTRACT',
  REPORT = 'REPORT',
  OTHER = 'OTHER',
}

export enum InteractionType {
  EMAIL = 'EMAIL',
  PHONE_CALL = 'PHONE_CALL',
  VIDEO_CALL = 'VIDEO_CALL',
  MEETING = 'MEETING',
  SITE_VISIT = 'SITE_VISIT',
  TRADE_SHOW = 'TRADE_SHOW',
  SAMPLE_REQUEST = 'SAMPLE_REQUEST',
  QUOTATION = 'QUOTATION',
  OTHER = 'OTHER',
}

export enum TaskType {
  FOLLOW_UP = 'FOLLOW_UP',
  SAMPLE_TEST = 'SAMPLE_TEST',
  SITE_AUDIT = 'SITE_AUDIT',
  PRICE_NEGOTIATION = 'PRICE_NEGOTIATION',
  CONTRACT_REVIEW = 'CONTRACT_REVIEW',
  VALIDATION = 'VALIDATION',
  DOCUMENTATION = 'DOCUMENTATION',
  OTHER = 'OTHER',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum DealStage {
  INQUIRY = 'INQUIRY',
  QUALIFICATION = 'QUALIFICATION',
  SAMPLE_TESTING = 'SAMPLE_TESTING',
  NEGOTIATION = 'NEGOTIATION',
  CONTRACT = 'CONTRACT',
  WON = 'WON',
  LOST = 'LOST',
}

export enum InventoryTransactionType {
  PURCHASE = 'PURCHASE',
  CONSUMPTION = 'CONSUMPTION',
  ADJUSTMENT = 'ADJUSTMENT',
  TRANSFER = 'TRANSFER',
  RETURN = 'RETURN',
  WRITE_OFF = 'WRITE_OFF',
}

export enum InventoryPolicyType {
  REORDER_POINT = 'REORDER_POINT',
  PERIODIC_REVIEW = 'PERIODIC_REVIEW',
  JUST_IN_TIME = 'JUST_IN_TIME',
  SAFETY_STOCK = 'SAFETY_STOCK',
}

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  VIEW = 'VIEW',
  EXPORT = 'EXPORT',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
}

// Category groups for UI
export const AssetCategoryGroups = {
  Pumps: [
    AssetCategory.INTAKE_PUMP,
    AssetCategory.FILTRATE_PUMP,
    AssetCategory.HIGH_PRESSURE_PUMP,
    AssetCategory.BOOSTER_PUMP,
    AssetCategory.PRODUCT_PUMP,
    AssetCategory.DOSING_PUMP,
  ],
  Filtration: [
    AssetCategory.UF_MODULE,
    AssetCategory.RO_MEMBRANE,
    AssetCategory.FILTER_CARTRIDGE,
    AssetCategory.SELF_CLEANING_FILTER,
    AssetCategory.DISC_FILTER,
  ],
  Electrical: [
    AssetCategory.VFD,
    AssetCategory.SWITCHGEAR,
  ],
  Other: [
    AssetCategory.ERD,
    AssetCategory.VALVE,
    AssetCategory.AIR_SYSTEM,
    AssetCategory.GENSET,
    AssetCategory.CHEMICAL,
  ],
};

// Display labels
export const SupplierCategoryLabels: Record<SupplierCategory, string> = {
  [SupplierCategory.MEMBRANE]: 'Membrane',
  [SupplierCategory.PUMP]: 'Pump',
  [SupplierCategory.CHEMICAL]: 'Chemical',
  [SupplierCategory.SYSTEM]: 'System',
  [SupplierCategory.ELECTRICAL]: 'Electrical',
  [SupplierCategory.VALVE]: 'Valve',
};

export const CriticalityColors: Record<CriticalityLevel, string> = {
  [CriticalityLevel.CRITICAL]: 'red',
  [CriticalityLevel.HIGH]: 'orange',
  [CriticalityLevel.MEDIUM]: 'yellow',
  [CriticalityLevel.LOW]: 'green',
};

export const ValidationStatusColors: Record<ValidationStatus, string> = {
  [ValidationStatus.NOT_STARTED]: 'gray',
  [ValidationStatus.IN_PROGRESS]: 'blue',
  [ValidationStatus.TESTING]: 'yellow',
  [ValidationStatus.APPROVED]: 'green',
  [ValidationStatus.REJECTED]: 'red',
};

export const DealStageColors: Record<DealStage, string> = {
  [DealStage.INQUIRY]: 'gray',
  [DealStage.QUALIFICATION]: 'blue',
  [DealStage.SAMPLE_TESTING]: 'cyan',
  [DealStage.NEGOTIATION]: 'yellow',
  [DealStage.CONTRACT]: 'orange',
  [DealStage.WON]: 'green',
  [DealStage.LOST]: 'red',
};

export const TaskPriorityColors: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: 'gray',
  [TaskPriority.MEDIUM]: 'blue',
  [TaskPriority.HIGH]: 'orange',
  [TaskPriority.URGENT]: 'red',
};
