# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

VivantWater2 is a comprehensive supplier management platform for Vivant Corporation's RO (Reverse Osmosis) water treatment operations. It manages suppliers, assets, inventory, CRM (contacts/tasks/deals), pricing, documents, and validation workflows — all centered around water treatment equipment procurement in China for Philippines-based desalination plants.

## Development Commands

```bash
npm run dev              # Start dev server (default port 5173)
npm run build            # TypeScript check + Vite production build
npm run lint             # ESLint
npm run preview          # Preview production build
npm run seed:supabase    # Seed Supabase database (tsx scripts/seed-supabase.ts)
```

No test framework is configured.

## Architecture

### Tech Stack
- React 19 + TypeScript (strict, `verbatimModuleSyntax: true`, `erasableSyntaxOnly: false` for enums)
- Vite 7, Mantine UI v8 (dark theme default), Tabler Icons
- Supabase (auth + Postgres) with localStorage-based demo/offline mode fallback
- TanStack React Query for server state, Zustand + Immer for UI/preferences state
- React Router v7 with lazy-loaded pages, react-markdown for rich content
- Recharts for dashboard charts, Leaflet for map views
- Zod for validation, xlsx/jspdf for exports

### Dual Backend: Supabase vs Demo Mode

The critical architectural pattern: **every API function in `src/lib/api.ts` branches on `isDemoMode`**.

- **Supabase mode**: Requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` env vars. Uses real Postgres via Supabase JS client. Auth via email/password or Google OAuth (restricted to `@vivant.com.ph` + `ferone@gmail.com`).
- **Demo mode**: Activated when env vars are missing or `VITE_DEMO_MODE=true`. Uses `src/lib/localDb.ts` — a localStorage-backed CRUD layer with `LocalCollection<T>` generic class. Auth uses hardcoded demo users from `src/lib/seedData.ts`.

When adding new API endpoints, you must implement both code paths in `api.ts`.

### Project Structure

```
src/
  app/           # App root, Router, AuthProvider, RoleProtectedRoute
  features/      # Feature modules (each has components/ subfolder)
    assets/      # Plant equipment with risk profiles, consumables, alt-supplier links
    auth/        # LoginPage
    admin/       # UserManagementPage (admin-only)
    crm/         # Contacts, Tasks, Deals
    dashboard/   # Summary stats + charts
    documents/   # Document management
    inventory/   # Consumables tracking, reorder policies
    manufacturers/ # OEM manufacturers
    prices/      # Price lists with inline editing
    settings/    # App settings
    suppliers/   # Supplier CRUD + detail profiles (markdown)
    validation/  # Supplier validation workflow
  lib/           # Core services
    api.ts       # Unified API (Supabase + local) — the main data access layer
    localDb.ts   # localStorage CRUD engine for demo mode
    supabase.ts  # Supabase client init + email domain checks
    store.ts     # Zustand stores (UIState + Preferences)
    seedData.ts  # Demo data auto-seeder
    queryClient.ts
    permissions.ts
    exportUtils.ts
    migrationData.ts
  shared/        # Shared components (AppLayout, PermissionGate)
  types/         # TypeScript types
    enums.ts     # All enums (UserRole, SupplierCategory, AssetCategory, etc.)
    database.ts  # Database entity interfaces
    api.ts       # Filter/summary types
    index.ts     # Re-exports all
  hooks/         # Custom hooks (usePermissions)
supabase/        # SQL schema and RLS fix scripts
scripts/         # DB seed/check scripts (TypeScript, run with tsx)
```

### Routing and Auth

`src/app/Router.tsx` defines all routes with React.lazy + Suspense. Routes are wrapped in:
- `ProtectedRoute` — redirects to `/login` if not authenticated
- `PublicRoute` — redirects to `/` if already authenticated
- `RoleProtectedRoute` — restricts by `UserRole` enum (used for admin routes)

Auth state lives in `AuthProvider` (React Context). The provider handles:
- Initial session check on mount (Supabase `getUser()` or localStorage)
- OAuth callback processing (hash fragment with `access_token`)
- Supabase `onAuthStateChange` subscription for token refresh/sign-out events
- RBAC helpers: `hasRole()`, `isAdmin`, `canEdit`, `canManage`

### State Management

- **Server state**: TanStack React Query — pages call `api.ts` functions in `useQuery`/`useMutation` hooks
- **UI state**: `useUIStore` (Zustand + Immer) — sidebar, filters, map view, selected items
- **Persisted preferences**: `usePreferencesStore` (Zustand + persist) — theme, favorites, table page size (key: `vw2-preferences`)

### Key Data Entities and Relationships

- **Suppliers** have contacts, interactions, notes, profiles (markdown), and price lists
- **Assets** (plant equipment) have risk profiles, consumables, and **alternative supplier links** — the core of the validation workflow
- **Alternative Supplier Links** connect assets to potential replacement suppliers with validation status tracking (NOT_STARTED → IN_PROGRESS → TESTING → APPROVED/REJECTED)
- **Deals** track procurement pipeline stages (INQUIRY → QUALIFICATION → SAMPLE_TESTING → NEGOTIATION → CONTRACT → WON/LOST)

### Database Schema

The Supabase schema is in `supabase/schema.sql`. The TypeScript types in `src/types/database.ts` mirror it. Enums in `src/types/enums.ts` must stay in sync with the database enum values (database uses lowercase snake_case for some enum values like validation_status).

### Layout

Mantine `AppShell` with 60px header and 280px collapsible sidebar. Navigation is defined as a data structure in `AppLayout.tsx`. Main content renders via React Router `<Outlet />`. Admin nav items only show for `UserRole.ADMIN`.

## TypeScript Notes

- `verbatimModuleSyntax: true` — use `import type { ... }` for type-only imports
- `erasableSyntaxOnly: false` — TypeScript enums are used throughout
- `noUnusedLocals: false`, `noUnusedParameters: false` — relaxed for development
- Target: ES2022

## Environment Variables

```
VITE_SUPABASE_URL=        # Supabase project URL (omit for demo mode)
VITE_SUPABASE_ANON_KEY=   # Supabase anon/public key (omit for demo mode)
VITE_DEMO_MODE=true       # Force demo mode even if Supabase is configured
```

## Deployment

Configured for Vercel. No `vercel.json` in this directory (relies on Vite defaults). Build output: `dist/`.
