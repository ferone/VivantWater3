// ============================================
// LOCAL DATABASE - Uses localStorage for demo mode
// ============================================

import type {
  Supplier,
  Manufacturer,
  Asset,
  AssetRiskProfile,
  AssetConsumable,
  AlternativeSupplierLink,
  Contact,
  Interaction,
  Task,
  Deal,
  PriceList,
  PriceItem,
  Document,
  Note,
  InventoryTransaction,
  InventoryPolicy,
  User,
  UserFavorite,
} from '../types';
import { UserRole } from '../types';

// Storage keys
const STORAGE_KEYS = {
  SUPPLIERS: 'vw2_suppliers',
  MANUFACTURERS: 'vw2_manufacturers',
  ASSETS: 'vw2_assets',
  RISK_PROFILES: 'vw2_risk_profiles',
  CONSUMABLES: 'vw2_consumables',
  ALTERNATIVE_LINKS: 'vw2_alternative_links',
  CONTACTS: 'vw2_contacts',
  INTERACTIONS: 'vw2_interactions',
  TASKS: 'vw2_tasks',
  DEALS: 'vw2_deals',
  PRICE_LISTS: 'vw2_price_lists',
  PRICE_ITEMS: 'vw2_price_items',
  DOCUMENTS: 'vw2_documents',
  NOTES: 'vw2_notes',
  INVENTORY_TRANSACTIONS: 'vw2_inventory_transactions',
  INVENTORY_POLICIES: 'vw2_inventory_policies',
  USERS: 'vw2_users',
  USER_FAVORITES: 'vw2_user_favorites',
  CURRENT_USER: 'vw2_current_user',
};

// Generate UUID
function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Get current timestamp
function now(): string {
  return new Date().toISOString();
}

// Generic CRUD operations
class LocalCollection<T extends { id: string }> {
  private key: string;

  constructor(key: string) {
    this.key = key;
  }

  private getAll(): T[] {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : [];
  }

  private saveAll(items: T[]): void {
    localStorage.setItem(this.key, JSON.stringify(items));
  }

  findAll(filter?: (item: T) => boolean): T[] {
    const items = this.getAll();
    return filter ? items.filter(filter) : items;
  }

  findById(id: string): T | null {
    const items = this.getAll();
    return items.find((item) => item.id === id) || null;
  }

  findOne(filter: (item: T) => boolean): T | null {
    const items = this.getAll();
    return items.find(filter) || null;
  }

  create(data: Omit<T, 'id'>): T {
    const items = this.getAll();
    const newItem = { ...data, id: generateId() } as T;
    items.push(newItem);
    this.saveAll(items);
    return newItem;
  }

  createWithId(data: T): T {
    const items = this.getAll();
    items.push(data);
    this.saveAll(items);
    return data;
  }

  update(id: string, data: Partial<T>): T | null {
    const items = this.getAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;

    items[index] = { ...items[index], ...data };
    this.saveAll(items);
    return items[index];
  }

  delete(id: string): boolean {
    const items = this.getAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return false;

    items.splice(index, 1);
    this.saveAll(items);
    return true;
  }

  deleteWhere(filter: (item: T) => boolean): number {
    const items = this.getAll();
    const originalLength = items.length;
    const filtered = items.filter((item) => !filter(item));
    this.saveAll(filtered);
    return originalLength - filtered.length;
  }

  count(filter?: (item: T) => boolean): number {
    return this.findAll(filter).length;
  }

  clear(): void {
    localStorage.removeItem(this.key);
  }
}

// Create collections for each entity
export const collections = {
  suppliers: new LocalCollection<Supplier>(STORAGE_KEYS.SUPPLIERS),
  manufacturers: new LocalCollection<Manufacturer>(STORAGE_KEYS.MANUFACTURERS),
  assets: new LocalCollection<Asset>(STORAGE_KEYS.ASSETS),
  riskProfiles: new LocalCollection<AssetRiskProfile>(STORAGE_KEYS.RISK_PROFILES),
  consumables: new LocalCollection<AssetConsumable>(STORAGE_KEYS.CONSUMABLES),
  alternativeLinks: new LocalCollection<AlternativeSupplierLink>(STORAGE_KEYS.ALTERNATIVE_LINKS),
  contacts: new LocalCollection<Contact>(STORAGE_KEYS.CONTACTS),
  interactions: new LocalCollection<Interaction>(STORAGE_KEYS.INTERACTIONS),
  tasks: new LocalCollection<Task>(STORAGE_KEYS.TASKS),
  deals: new LocalCollection<Deal>(STORAGE_KEYS.DEALS),
  priceLists: new LocalCollection<PriceList>(STORAGE_KEYS.PRICE_LISTS),
  priceItems: new LocalCollection<PriceItem>(STORAGE_KEYS.PRICE_ITEMS),
  documents: new LocalCollection<Document>(STORAGE_KEYS.DOCUMENTS),
  notes: new LocalCollection<Note>(STORAGE_KEYS.NOTES),
  inventoryTransactions: new LocalCollection<InventoryTransaction>(STORAGE_KEYS.INVENTORY_TRANSACTIONS),
  inventoryPolicies: new LocalCollection<InventoryPolicy>(STORAGE_KEYS.INVENTORY_POLICIES),
  users: new LocalCollection<User>(STORAGE_KEYS.USERS),
  userFavorites: new LocalCollection<UserFavorite>(STORAGE_KEYS.USER_FAVORITES),
};

// Auth helpers
export const localAuth = {
  getCurrentUser(): User | null {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  login(email: string, password: string): User | null {
    // Demo credentials
    if (email === 'admin@vivant.com' && password === 'admin123') {
      let user = collections.users.findOne((u) => u.email === email);
      if (!user) {
        user = collections.users.create({
          email: 'admin@vivant.com',
          full_name: 'Admin User',
          role: UserRole.ADMIN,
          is_active: true,
          created_at: now(),
          updated_at: now(),
        }) as User;
      }
      user.last_login_at = now();
      collections.users.update(user.id, { last_login_at: user.last_login_at });
      this.setCurrentUser(user);
      return user;
    }

    if (email === 'viewer@vivant.com' && password === 'viewer123') {
      let user = collections.users.findOne((u) => u.email === email);
      if (!user) {
        user = collections.users.create({
          email: 'viewer@vivant.com',
          full_name: 'Viewer User',
          role: UserRole.VIEWER,
          is_active: true,
          created_at: now(),
          updated_at: now(),
        }) as User;
      }
      user.last_login_at = now();
      collections.users.update(user.id, { last_login_at: user.last_login_at });
      this.setCurrentUser(user);
      return user;
    }

    return null;
  },

  logout(): void {
    this.setCurrentUser(null);
  },
};

// Utility exports
export { generateId, now };
