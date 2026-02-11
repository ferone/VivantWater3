// ============================================
// UNIFIED API SERVICE
// Works with both Supabase and local storage
// ============================================

import { supabase, isDemoMode, getOAuthRedirectUrl, isEmailAllowed, isAdminEmail } from './supabase';
import { collections, localAuth, now, generateId } from './localDb';
import { UserRole } from '../types';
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
  SupplierProfile,
} from '../types';
import type {
  SupplierFilters,
  AssetFilters,
  TaskFilters,
  DealFilters,
  DashboardSummary,
  ValidationSummary,
  PipelineSummary,
} from '../types';
import { ValidationStatus, TaskStatus, DealStage, CriticalityLevel } from '../types';

// ============================================
// AUTH API
// ============================================

export const authApi = {
  async login(email: string, password: string): Promise<User | null> {
    if (isDemoMode) {
      return localAuth.login(email, password);
    }

    const { data, error } = await supabase!.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) return null;

    const { data: userData } = await supabase!
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return userData;
  },

  async loginWithGoogle(): Promise<void> {
    if (isDemoMode) {
      throw new Error('Google login is not available in demo mode. Use email/password instead.');
    }

    const { error } = await supabase!.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) throw error;
  },

  async handleOAuthCallback(): Promise<User | null> {
    if (isDemoMode) return null;

    const { data: { session }, error } = await supabase!.auth.getSession();

    if (error || !session) return null;

    const email = session.user.email;
    if (!email) return null;

    // Client-side email validation (server-side trigger also validates)
    if (!isEmailAllowed(email)) {
      await supabase!.auth.signOut();
      throw new Error('Unauthorized email. Only @vivant.com.ph emails and ferone@gmail.com are allowed.');
    }

    // Fetch or create user record
    let { data: userData } = await supabase!
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();

    // If user doesn't exist yet (first login), create them
    if (!userData) {
      const timestamp = now();
      const role = isAdminEmail(email) ? UserRole.ADMIN : UserRole.VIEWER;
      const fullName = session.user.user_metadata?.full_name ||
                       session.user.user_metadata?.name ||
                       email.split('@')[0];

      const { data: newUser, error: createError } = await supabase!
        .from('users')
        .insert({
          id: session.user.id,
          email: email,
          full_name: fullName,
          role: role,
          is_active: true,
          last_login_at: timestamp,
          created_at: timestamp,
          updated_at: timestamp,
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating user:', createError);
        return null;
      }
      userData = newUser;
    } else {
      // Update last login time
      await supabase!
        .from('users')
        .update({ last_login_at: now(), updated_at: now() })
        .eq('id', session.user.id);
    }

    return userData;
  },

  async logout(): Promise<void> {
    if (isDemoMode) {
      localAuth.logout();
      return;
    }

    await supabase!.auth.signOut();
  },

  async getCurrentUser(): Promise<User | null> {
    if (isDemoMode) {
      return localAuth.getCurrentUser();
    }

    const { data: { user } } = await supabase!.auth.getUser();
    if (!user) return null;

    const { data: userData } = await supabase!
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    return userData;
  },
};

// ============================================
// USERS API (Admin Only)
// ============================================

export const usersApi = {
  async getAll(): Promise<User[]> {
    if (isDemoMode) {
      return collections.users.findAll();
    }

    const { data, error } = await supabase!
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getById(id: string): Promise<User | null> {
    if (isDemoMode) {
      return collections.users.findById(id);
    }

    const { data, error } = await supabase!
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return data;
  },

  async updateRole(userId: string, role: UserRole): Promise<User | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.users.update(userId, {
        role,
        updated_at: timestamp
      });
    }

    const { data, error } = await supabase!
      .from('users')
      .update({ role, updated_at: timestamp })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async toggleActive(userId: string, isActive: boolean): Promise<User | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.users.update(userId, {
        is_active: isActive,
        updated_at: timestamp
      });
    }

    const { data, error } = await supabase!
      .from('users')
      .update({ is_active: isActive, updated_at: timestamp })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async delete(userId: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.users.delete(userId);
    }

    const { error } = await supabase!
      .from('users')
      .delete()
      .eq('id', userId);

    return !error;
  },
};

// ============================================
// SUPPLIERS API
// ============================================

export const suppliersApi = {
  async getAll(filters?: SupplierFilters): Promise<Supplier[]> {
    if (isDemoMode) {
      let suppliers = collections.suppliers.findAll();

      if (filters) {
        if (filters.category) {
          suppliers = suppliers.filter((s) => s.category === filters.category);
        }
        if (filters.province) {
          suppliers = suppliers.filter((s) => s.province === filters.province);
        }
        if (filters.search) {
          const search = filters.search.toLowerCase();
          suppliers = suppliers.filter(
            (s) =>
              s.name.toLowerCase().includes(search) ||
              s.name_zh?.toLowerCase().includes(search) ||
              s.description?.toLowerCase().includes(search)
          );
        }
        if (filters.isActive !== undefined) {
          suppliers = suppliers.filter((s) => s.is_active === filters.isActive);
        }
      }

      return suppliers;
    }

    let query = supabase!.from('suppliers').select('*');

    if (filters?.category) query = query.eq('category', filters.category);
    if (filters?.province) query = query.eq('province', filters.province);
    if (filters?.search) query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    if (filters?.isActive !== undefined) query = query.eq('is_active', filters.isActive);

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getById(id: string): Promise<Supplier | null> {
    if (isDemoMode) {
      return collections.suppliers.findById(id);
    }

    const { data, error } = await supabase!
      .from('suppliers')
      .select('*')
      .eq('id', id)
      .single();

    if (error) return null;
    return data;
  },

  async create(supplier: Partial<Supplier>): Promise<Supplier> {
    const timestamp = now();

    if (isDemoMode) {
      const newSupplier: Supplier = {
        ...supplier,
        id: supplier.id || `sup-${generateId().slice(0, 8)}`,
        created_at: timestamp,
        updated_at: timestamp,
      } as Supplier;
      return collections.suppliers.createWithId(newSupplier);
    }

    const { data, error } = await supabase!
      .from('suppliers')
      .insert({ ...supplier, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Supplier>): Promise<Supplier | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.suppliers.update(id, { ...updates, updated_at: timestamp });
    }

    const { data, error } = await supabase!
      .from('suppliers')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    if (error) return null;
    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.suppliers.delete(id);
    }

    const { error } = await supabase!.from('suppliers').delete().eq('id', id);
    return !error;
  },

  async getProfile(supplierId: string): Promise<SupplierProfile | null> {
    if (isDemoMode) {
      // For demo, store profiles as notes with entity_type 'supplier_profile'
      const note = collections.notes.findOne(
        (n) => n.entity_type === 'supplier_profile' && n.entity_id === supplierId
      );
      if (!note) return null;
      return {
        id: note.id,
        supplier_id: supplierId,
        content: note.content,
        version: 1,
        created_at: note.created_at,
        updated_at: note.updated_at,
      } as SupplierProfile;
    }

    const { data } = await supabase!
      .from('supplier_profiles')
      .select('*')
      .eq('supplier_id', supplierId)
      .single();

    return data;
  },

  async updateProfile(supplierId: string, content: string): Promise<SupplierProfile> {
    const timestamp = now();

    if (isDemoMode) {
      let note = collections.notes.findOne(
        (n) => n.entity_type === 'supplier_profile' && n.entity_id === supplierId
      );

      if (note) {
        collections.notes.update(note.id, { content, updated_at: timestamp });
      } else {
        note = collections.notes.create({
          content,
          entity_type: 'supplier_profile',
          entity_id: supplierId,
          is_pinned: false,
          created_at: timestamp,
          updated_at: timestamp,
        }) as Note;
      }

      return {
        id: note.id,
        supplier_id: supplierId,
        content,
        version: 1,
        created_at: note.created_at,
        updated_at: timestamp,
      } as SupplierProfile;
    }

    const { data, error } = await supabase!
      .from('supplier_profiles')
      .upsert({
        supplier_id: supplierId,
        content,
        updated_at: timestamp,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};

// ============================================
// MANUFACTURERS API
// ============================================

export const manufacturersApi = {
  async getAll(): Promise<Manufacturer[]> {
    if (isDemoMode) {
      return collections.manufacturers.findAll();
    }

    const { data, error } = await supabase!.from('manufacturers').select('*');
    if (error) throw error;
    return data || [];
  },

  async getById(id: string): Promise<Manufacturer | null> {
    if (isDemoMode) {
      return collections.manufacturers.findById(id);
    }

    const { data } = await supabase!
      .from('manufacturers')
      .select('*')
      .eq('id', id)
      .single();

    return data;
  },

  async create(manufacturer: Partial<Manufacturer>): Promise<Manufacturer> {
    const timestamp = now();

    if (isDemoMode) {
      const newMfr: Manufacturer = {
        ...manufacturer,
        id: manufacturer.id || `mfr-${generateId().slice(0, 8)}`,
        created_at: timestamp,
        updated_at: timestamp,
      } as Manufacturer;
      return collections.manufacturers.createWithId(newMfr);
    }

    const { data, error } = await supabase!
      .from('manufacturers')
      .insert({ ...manufacturer, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Manufacturer>): Promise<Manufacturer | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.manufacturers.update(id, { ...updates, updated_at: timestamp });
    }

    const { data } = await supabase!
      .from('manufacturers')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.manufacturers.delete(id);
    }

    const { error } = await supabase!.from('manufacturers').delete().eq('id', id);
    return !error;
  },
};

// ============================================
// ASSETS API
// ============================================

export const assetsApi = {
  async getAll(filters?: AssetFilters): Promise<Asset[]> {
    if (isDemoMode) {
      let assets = collections.assets.findAll();

      // Join related data
      assets = assets.map((asset) => ({
        ...asset,
        original_manufacturer: asset.original_manufacturer_id
          ? collections.manufacturers.findById(asset.original_manufacturer_id) || undefined
          : undefined,
        risk_profile: collections.riskProfiles.findOne((r) => r.asset_id === asset.id) || undefined,
        consumable: collections.consumables.findOne((c) => c.asset_id === asset.id) || undefined,
        alternatives: collections.alternativeLinks.findAll((a) => a.asset_id === asset.id),
      }));

      if (filters) {
        if (filters.category) {
          assets = assets.filter((a) => a.category === filters.category);
        }
        if (filters.search) {
          const search = filters.search.toLowerCase();
          assets = assets.filter(
            (a) =>
              a.name.toLowerCase().includes(search) ||
              a.tag_id.toLowerCase().includes(search)
          );
        }
        if (filters.minRiskScore !== undefined) {
          assets = assets.filter((a) => (a.risk_profile?.risk_score || 0) >= filters.minRiskScore!);
        }
      }

      return assets;
    }

    let query = supabase!.from('assets').select(`
      *,
      original_manufacturer:manufacturers(*),
      risk_profile:asset_risk_profiles(*),
      consumable:asset_consumables(*),
      alternatives:alternative_supplier_links(*)
    `);

    if (filters?.category) query = query.eq('category', filters.category);
    if (filters?.search) query = query.or(`name.ilike.%${filters.search}%,tag_id.ilike.%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getById(id: string): Promise<Asset | null> {
    if (isDemoMode) {
      const asset = collections.assets.findById(id);
      if (!asset) return null;

      return {
        ...asset,
        original_manufacturer: asset.original_manufacturer_id
          ? collections.manufacturers.findById(asset.original_manufacturer_id) || undefined
          : undefined,
        risk_profile: collections.riskProfiles.findOne((r) => r.asset_id === id) || undefined,
        consumable: collections.consumables.findOne((c) => c.asset_id === id) || undefined,
        alternatives: collections.alternativeLinks.findAll((a) => a.asset_id === id).map((alt) => ({
          ...alt,
          supplier: collections.suppliers.findById(alt.supplier_id) || undefined,
        })),
      };
    }

    const { data } = await supabase!
      .from('assets')
      .select(`
        *,
        original_manufacturer:manufacturers(*),
        risk_profile:asset_risk_profiles(*),
        consumable:asset_consumables(*),
        alternatives:alternative_supplier_links(*, supplier:suppliers(*))
      `)
      .eq('id', id)
      .single();

    return data;
  },

  async create(asset: Partial<Asset>): Promise<Asset> {
    const timestamp = now();

    if (isDemoMode) {
      const newAsset: Asset = {
        ...asset,
        id: asset.id || `asset-${generateId().slice(0, 8)}`,
        created_at: timestamp,
        updated_at: timestamp,
      } as Asset;
      return collections.assets.createWithId(newAsset);
    }

    const { data, error } = await supabase!
      .from('assets')
      .insert({ ...asset, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Asset>): Promise<Asset | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.assets.update(id, { ...updates, updated_at: timestamp });
    }

    const { data } = await supabase!
      .from('assets')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      // Also delete related data
      collections.riskProfiles.deleteWhere((r) => r.asset_id === id);
      collections.consumables.deleteWhere((c) => c.asset_id === id);
      collections.alternativeLinks.deleteWhere((a) => a.asset_id === id);
      return collections.assets.delete(id);
    }

    const { error } = await supabase!.from('assets').delete().eq('id', id);
    return !error;
  },

  async updateRiskProfile(assetId: string, profile: Partial<AssetRiskProfile>): Promise<AssetRiskProfile> {
    const timestamp = now();

    if (isDemoMode) {
      let existing = collections.riskProfiles.findOne((r) => r.asset_id === assetId);

      if (existing) {
        return collections.riskProfiles.update(existing.id, { ...profile, updated_at: timestamp })!;
      } else {
        return collections.riskProfiles.create({
          ...profile,
          asset_id: assetId,
          created_at: timestamp,
          updated_at: timestamp,
        } as Omit<AssetRiskProfile, 'id'>) as AssetRiskProfile;
      }
    }

    const { data, error } = await supabase!
      .from('asset_risk_profiles')
      .upsert({ ...profile, asset_id: assetId, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateConsumable(assetId: string, consumable: Partial<AssetConsumable>): Promise<AssetConsumable> {
    const timestamp = now();

    if (isDemoMode) {
      let existing = collections.consumables.findOne((c) => c.asset_id === assetId);

      if (existing) {
        return collections.consumables.update(existing.id, { ...consumable, updated_at: timestamp })!;
      } else {
        return collections.consumables.create({
          ...consumable,
          asset_id: assetId,
          created_at: timestamp,
          updated_at: timestamp,
        } as Omit<AssetConsumable, 'id'>) as AssetConsumable;
      }
    }

    const { data, error } = await supabase!
      .from('asset_consumables')
      .upsert({ ...consumable, asset_id: assetId, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};

// ============================================
// ALTERNATIVE LINKS API
// ============================================

export const alternativeLinksApi = {
  async getByAsset(assetId: string): Promise<AlternativeSupplierLink[]> {
    if (isDemoMode) {
      return collections.alternativeLinks.findAll((a) => a.asset_id === assetId).map((alt) => ({
        ...alt,
        supplier: collections.suppliers.findById(alt.supplier_id) || undefined,
      }));
    }

    const { data } = await supabase!
      .from('alternative_supplier_links')
      .select('*, supplier:suppliers(*)')
      .eq('asset_id', assetId);

    return data || [];
  },

  async create(link: Omit<AlternativeSupplierLink, 'id' | 'created_at' | 'updated_at'>): Promise<AlternativeSupplierLink> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.alternativeLinks.create({
        ...link,
        created_at: timestamp,
        updated_at: timestamp,
      } as Omit<AlternativeSupplierLink, 'id'>) as AlternativeSupplierLink;
    }

    const { data, error } = await supabase!
      .from('alternative_supplier_links')
      .insert({ ...link, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateStatus(id: string, status: ValidationStatus, notes?: string): Promise<AlternativeSupplierLink | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.alternativeLinks.update(id, {
        validation_status: status,
        notes,
        validated_at: status === ValidationStatus.APPROVED ? timestamp : undefined,
        updated_at: timestamp,
      });
    }

    const { data } = await supabase!
      .from('alternative_supplier_links')
      .update({
        validation_status: status,
        notes,
        validated_at: status === ValidationStatus.APPROVED ? timestamp : null,
        updated_at: timestamp,
      })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async update(
    id: string,
    updates: Partial<Pick<AlternativeSupplierLink, 'price_estimate_usd' | 'lead_time_weeks' | 'product_model' | 'notes' | 'is_primary'>>
  ): Promise<AlternativeSupplierLink | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.alternativeLinks.update(id, {
        ...updates,
        updated_at: timestamp,
      });
    }

    const { data } = await supabase!
      .from('alternative_supplier_links')
      .update({
        ...updates,
        updated_at: timestamp,
      })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.alternativeLinks.delete(id);
    }

    const { error } = await supabase!.from('alternative_supplier_links').delete().eq('id', id);
    return !error;
  },
};

// ============================================
// CRM - CONTACTS API
// ============================================

export const contactsApi = {
  async getBySupplier(supplierId: string): Promise<Contact[]> {
    if (isDemoMode) {
      return collections.contacts.findAll((c) => c.supplier_id === supplierId);
    }

    const { data } = await supabase!
      .from('contacts')
      .select('*')
      .eq('supplier_id', supplierId);

    return data || [];
  },

  async create(contact: Omit<Contact, 'id' | 'created_at' | 'updated_at'>): Promise<Contact> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.contacts.create({
        ...contact,
        created_at: timestamp,
        updated_at: timestamp,
      } as Omit<Contact, 'id'>) as Contact;
    }

    const { data, error } = await supabase!
      .from('contacts')
      .insert({ ...contact, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Contact>): Promise<Contact | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.contacts.update(id, { ...updates, updated_at: timestamp });
    }

    const { data } = await supabase!
      .from('contacts')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.contacts.delete(id);
    }

    const { error } = await supabase!.from('contacts').delete().eq('id', id);
    return !error;
  },
};

// ============================================
// CRM - TASKS API
// ============================================

export const tasksApi = {
  async getAll(filters?: TaskFilters): Promise<Task[]> {
    if (isDemoMode) {
      let tasks = collections.tasks.findAll();

      if (filters) {
        if (filters.status) tasks = tasks.filter((t) => t.status === filters.status);
        if (filters.priority) tasks = tasks.filter((t) => t.priority === filters.priority);
        if (filters.assignedTo) tasks = tasks.filter((t) => t.assigned_to === filters.assignedTo);
        if (filters.supplierId) tasks = tasks.filter((t) => t.supplier_id === filters.supplierId);
      }

      return tasks.map((task) => ({
        ...task,
        supplier: task.supplier_id ? collections.suppliers.findById(task.supplier_id) || undefined : undefined,
        asset: task.asset_id ? collections.assets.findById(task.asset_id) || undefined : undefined,
      }));
    }

    let query = supabase!.from('tasks').select('*, supplier:suppliers(*), asset:assets(*)');

    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.priority) query = query.eq('priority', filters.priority);
    if (filters?.assignedTo) query = query.eq('assigned_to', filters.assignedTo);
    if (filters?.supplierId) query = query.eq('supplier_id', filters.supplierId);

    const { data } = await query;
    return data || [];
  },

  async create(task: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<Task> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.tasks.create({
        ...task,
        created_at: timestamp,
        updated_at: timestamp,
      } as Omit<Task, 'id'>) as Task;
    }

    const { data, error } = await supabase!
      .from('tasks')
      .insert({ ...task, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Task>): Promise<Task | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.tasks.update(id, { ...updates, updated_at: timestamp });
    }

    const { data } = await supabase!
      .from('tasks')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async complete(id: string): Promise<Task | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.tasks.update(id, {
        status: TaskStatus.COMPLETED,
        completed_at: timestamp,
        updated_at: timestamp,
      });
    }

    const { data } = await supabase!
      .from('tasks')
      .update({
        status: TaskStatus.COMPLETED,
        completed_at: timestamp,
        updated_at: timestamp,
      })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.tasks.delete(id);
    }

    const { error } = await supabase!.from('tasks').delete().eq('id', id);
    return !error;
  },

  async getOverdue(): Promise<Task[]> {
    const today = new Date().toISOString().split('T')[0];

    if (isDemoMode) {
      return collections.tasks.findAll(
        (t) => t.status !== TaskStatus.COMPLETED && t.due_date !== undefined && t.due_date < today
      );
    }

    const { data } = await supabase!
      .from('tasks')
      .select('*')
      .neq('status', TaskStatus.COMPLETED)
      .lt('due_date', today);

    return data || [];
  },
};

// ============================================
// CRM - DEALS API
// ============================================

export const dealsApi = {
  async getAll(filters?: DealFilters): Promise<Deal[]> {
    if (isDemoMode) {
      let deals = collections.deals.findAll();

      if (filters) {
        if (filters.stage) deals = deals.filter((d) => d.stage === filters.stage);
        if (filters.supplierId) deals = deals.filter((d) => d.supplier_id === filters.supplierId);
      }

      return deals.map((deal) => ({
        ...deal,
        supplier: collections.suppliers.findById(deal.supplier_id) || undefined,
      }));
    }

    let query = supabase!.from('deals').select('*, supplier:suppliers(*)');

    if (filters?.stage) query = query.eq('stage', filters.stage);
    if (filters?.supplierId) query = query.eq('supplier_id', filters.supplierId);

    const { data } = await query;
    return data || [];
  },

  async create(deal: Omit<Deal, 'id' | 'created_at' | 'updated_at'>): Promise<Deal> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.deals.create({
        ...deal,
        created_at: timestamp,
        updated_at: timestamp,
      } as Omit<Deal, 'id'>) as Deal;
    }

    const { data, error } = await supabase!
      .from('deals')
      .insert({ ...deal, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Deal>): Promise<Deal | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.deals.update(id, { ...updates, updated_at: timestamp });
    }

    const { data } = await supabase!
      .from('deals')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async updateStage(id: string, stage: DealStage): Promise<Deal | null> {
    const timestamp = now();
    const updates: Partial<Deal> = { stage, updated_at: timestamp };

    if (stage === DealStage.WON || stage === DealStage.LOST) {
      updates.actual_close_date = timestamp.split('T')[0];
    }

    if (isDemoMode) {
      return collections.deals.update(id, updates);
    }

    const { data } = await supabase!
      .from('deals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.deals.delete(id);
    }

    const { error } = await supabase!.from('deals').delete().eq('id', id);
    return !error;
  },

  async getPipelineSummary(): Promise<PipelineSummary[]> {
    const deals = await this.getAll();
    const stages = Object.values(DealStage);

    return stages.map((stage) => {
      const stageDeals = deals.filter((d) => d.stage === stage);
      return {
        stage,
        count: stageDeals.length,
        totalValue: stageDeals.reduce((sum, d) => sum + (d.value_usd || 0), 0),
      };
    });
  },
};

// ============================================
// CRM - INTERACTIONS API
// ============================================

export const interactionsApi = {
  async getBySupplier(supplierId: string): Promise<Interaction[]> {
    if (isDemoMode) {
      return collections.interactions
        .findAll((i) => i.supplier_id === supplierId)
        .sort((a, b) => new Date(b.interaction_date).getTime() - new Date(a.interaction_date).getTime());
    }

    const { data } = await supabase!
      .from('interactions')
      .select('*, contact:contacts(*)')
      .eq('supplier_id', supplierId)
      .order('interaction_date', { ascending: false });

    return data || [];
  },

  async create(interaction: Omit<Interaction, 'id' | 'created_at'>): Promise<Interaction> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.interactions.create({
        ...interaction,
        created_at: timestamp,
      } as Omit<Interaction, 'id'>) as Interaction;
    }

    const { data, error } = await supabase!
      .from('interactions')
      .insert({ ...interaction, created_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.interactions.delete(id);
    }

    const { error } = await supabase!.from('interactions').delete().eq('id', id);
    return !error;
  },
};

// ============================================
// NOTES API
// ============================================

export const notesApi = {
  async getByEntity(entityType: string, entityId: string): Promise<Note[]> {
    if (isDemoMode) {
      return collections.notes
        .findAll((n) => n.entity_type === entityType && n.entity_id === entityId)
        .sort((a, b) => {
          // Pinned first, then by date
          if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
    }

    const { data } = await supabase!
      .from('notes')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });

    return data || [];
  },

  async create(note: Omit<Note, 'id' | 'created_at' | 'updated_at'>): Promise<Note> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.notes.create({
        ...note,
        created_at: timestamp,
        updated_at: timestamp,
      } as Omit<Note, 'id'>) as Note;
    }

    const { data, error } = await supabase!
      .from('notes')
      .insert({ ...note, created_at: timestamp, updated_at: timestamp })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<Note>): Promise<Note | null> {
    const timestamp = now();

    if (isDemoMode) {
      return collections.notes.update(id, { ...updates, updated_at: timestamp });
    }

    const { data } = await supabase!
      .from('notes')
      .update({ ...updates, updated_at: timestamp })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async togglePin(id: string): Promise<Note | null> {
    if (isDemoMode) {
      const note = collections.notes.findById(id);
      if (!note) return null;
      return collections.notes.update(id, { is_pinned: !note.is_pinned, updated_at: now() });
    }

    const { data: existing } = await supabase!
      .from('notes')
      .select('is_pinned')
      .eq('id', id)
      .single();

    if (!existing) return null;

    const { data } = await supabase!
      .from('notes')
      .update({ is_pinned: !existing.is_pinned, updated_at: now() })
      .eq('id', id)
      .select()
      .single();

    return data;
  },

  async delete(id: string): Promise<boolean> {
    if (isDemoMode) {
      return collections.notes.delete(id);
    }

    const { error } = await supabase!.from('notes').delete().eq('id', id);
    return !error;
  },
};

// ============================================
// DASHBOARD API
// ============================================

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    if (isDemoMode) {
      const suppliers = collections.suppliers.findAll((s) => s.is_active);
      const assets = collections.assets.findAll((a) => a.is_active);
      const riskProfiles = collections.riskProfiles.findAll();
      const links = collections.alternativeLinks.findAll();
      const tasks = collections.tasks.findAll((t) => t.status !== TaskStatus.COMPLETED);
      const deals = collections.deals.findAll((d) => d.stage !== DealStage.WON && d.stage !== DealStage.LOST);
      const consumables = collections.consumables.findAll();

      const today = new Date().toISOString().split('T')[0];

      return {
        totalSuppliers: suppliers.length,
        totalAssets: assets.length,
        criticalAssets: riskProfiles.filter((r) => r.criticality_level === CriticalityLevel.CRITICAL).length,
        highRiskAssets: riskProfiles.filter((r) => r.risk_score >= 70).length,
        pendingValidations: links.filter((l) => l.validation_status === ValidationStatus.NOT_STARTED).length,
        approvedValidations: links.filter((l) => l.validation_status === ValidationStatus.APPROVED).length,
        openTasks: tasks.length,
        overdueTasks: tasks.filter((t) => t.due_date && t.due_date < today).length,
        activeDeals: deals.length,
        totalDealValue: deals.reduce((sum, d) => sum + (d.value_usd || 0), 0),
        lowStockItems: consumables.filter((c) => c.current_stock <= (c.minimum_stock || 0)).length,
      };
    }

    // Query Supabase for actual counts
    const supabaseClient = supabase!;
    const today = new Date().toISOString().split('T')[0];

    // Run queries in parallel for efficiency
    const [
      suppliersResult,
      assetsResult,
      riskProfilesResult,
      linksResult,
      tasksResult,
      dealsResult,
      consumablesResult,
    ] = await Promise.all([
      supabaseClient.from('suppliers').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabaseClient.from('assets').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabaseClient.from('asset_risk_profiles').select('criticality_level, risk_score'),
      supabaseClient.from('alternative_supplier_links').select('validation_status'),
      supabaseClient.from('tasks').select('due_date').neq('status', 'completed'),
      supabaseClient.from('deals').select('value_usd').not('stage', 'in', '("won","lost")'),
      supabaseClient.from('asset_consumables').select('current_stock, minimum_stock'),
    ]);

    const riskProfiles = riskProfilesResult.data || [];
    const links = linksResult.data || [];
    const tasks = tasksResult.data || [];
    const deals = dealsResult.data || [];
    const consumables = consumablesResult.data || [];

    return {
      totalSuppliers: suppliersResult.count || 0,
      totalAssets: assetsResult.count || 0,
      criticalAssets: riskProfiles.filter((r) => r.criticality_level === 'critical').length,
      highRiskAssets: riskProfiles.filter((r) => r.risk_score >= 70).length,
      pendingValidations: links.filter((l) => l.validation_status === 'not_started').length,
      approvedValidations: links.filter((l) => l.validation_status === 'approved').length,
      openTasks: tasks.length,
      overdueTasks: tasks.filter((t) => t.due_date && t.due_date < today).length,
      activeDeals: deals.length,
      totalDealValue: deals.reduce((sum, d) => sum + (d.value_usd || 0), 0),
      lowStockItems: consumables.filter((c) => c.current_stock <= (c.minimum_stock || 0)).length,
    };
  },

  async getValidationSummary(): Promise<ValidationSummary> {
    if (isDemoMode) {
      const links = collections.alternativeLinks.findAll();

      return {
        notStarted: links.filter((l) => l.validation_status === ValidationStatus.NOT_STARTED).length,
        inProgress: links.filter((l) => l.validation_status === ValidationStatus.IN_PROGRESS).length,
        testing: links.filter((l) => l.validation_status === ValidationStatus.TESTING).length,
        approved: links.filter((l) => l.validation_status === ValidationStatus.APPROVED).length,
        rejected: links.filter((l) => l.validation_status === ValidationStatus.REJECTED).length,
      };
    }

    // Query Supabase for validation status counts
    const supabaseClient = supabase!;
    const { data: links } = await supabaseClient
      .from('alternative_supplier_links')
      .select('validation_status');

    const linkData = links || [];

    return {
      notStarted: linkData.filter((l) => l.validation_status === 'not_started').length,
      inProgress: linkData.filter((l) => l.validation_status === 'in_progress').length,
      testing: linkData.filter((l) => l.validation_status === 'testing').length,
      approved: linkData.filter((l) => l.validation_status === 'approved').length,
      rejected: linkData.filter((l) => l.validation_status === 'rejected').length,
    };
  },
};
