import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './providers/AuthProvider';
import { AppLayout } from '../shared/components/layout/AppLayout';
import { LoginPage } from '../features/auth/components/LoginPage';
import { RoleProtectedRoute } from './components/RoleProtectedRoute';
import { UserRole } from '../types';

// Lazy load pages for better performance
import { Suspense, lazy } from 'react';
import { Center, Loader } from '@mantine/core';

// Dashboard
const DashboardPage = lazy(() => import('../features/dashboard/components/DashboardPage'));

// Suppliers
const SuppliersPage = lazy(() => import('../features/suppliers/components/SuppliersPage'));
const SupplierDetailPage = lazy(() => import('../features/suppliers/components/SupplierDetailPage'));
const SupplierFormPage = lazy(() => import('../features/suppliers/components/SupplierFormPage'));

// Manufacturers
const ManufacturersPage = lazy(() => import('../features/manufacturers/components/ManufacturersPage'));

// Assets
const AssetsPage = lazy(() => import('../features/assets/components/AssetsPage'));
const AssetDetailPage = lazy(() => import('../features/assets/components/AssetDetailPage'));
const AssetFormPage = lazy(() => import('../features/assets/components/AssetFormPage'));
const RiskMatrixPage = lazy(() => import('../features/assets/components/RiskMatrixPage'));
const ValidationPage = lazy(() => import('../features/validation/components/ValidationPage'));

// Inventory
const ConsumablesPage = lazy(() => import('../features/inventory/components/ConsumablesPage'));
const PoliciesPage = lazy(() => import('../features/inventory/components/PoliciesPage'));

// CRM
const ContactsPage = lazy(() => import('../features/crm/components/ContactsPage'));
const TasksPage = lazy(() => import('../features/crm/components/TasksPage'));
const DealsPage = lazy(() => import('../features/crm/components/DealsPage'));

// Prices
const PricesPage = lazy(() => import('../features/prices/components/PricesPage'));

// Documents
const DocumentsPage = lazy(() => import('../features/documents/components/DocumentsPage'));

// Settings
const SettingsPage = lazy(() => import('../features/settings/components/SettingsPage'));

// Admin
const UserManagementPage = lazy(() => import('../features/admin/components/UserManagementPage'));

// Loading fallback
function PageLoader() {
  return (
    <Center h="50vh">
      <Loader size="lg" />
    </Center>
  );
}

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Public route wrapper (redirects to dashboard if already logged in)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard */}
          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            }
          />

          {/* Suppliers */}
          <Route path="suppliers">
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <SuppliersPage />
                </Suspense>
              }
            />
            <Route
              path="new"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SupplierFormPage />
                </Suspense>
              }
            />
            <Route
              path=":id"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SupplierDetailPage />
                </Suspense>
              }
            />
            <Route
              path=":id/edit"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SupplierFormPage />
                </Suspense>
              }
            />
          </Route>

          {/* Manufacturers */}
          <Route
            path="manufacturers"
            element={
              <Suspense fallback={<PageLoader />}>
                <ManufacturersPage />
              </Suspense>
            }
          />

          {/* Assets */}
          <Route path="assets">
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <AssetsPage />
                </Suspense>
              }
            />
            <Route
              path="new"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AssetFormPage />
                </Suspense>
              }
            />
            <Route
              path="risk-matrix"
              element={
                <Suspense fallback={<PageLoader />}>
                  <RiskMatrixPage />
                </Suspense>
              }
            />
            <Route
              path="validation"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ValidationPage />
                </Suspense>
              }
            />
            <Route
              path=":id"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AssetDetailPage />
                </Suspense>
              }
            />
            <Route
              path=":id/edit"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AssetFormPage />
                </Suspense>
              }
            />
          </Route>

          {/* Inventory */}
          <Route path="inventory">
            <Route
              path="consumables"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ConsumablesPage />
                </Suspense>
              }
            />
            <Route
              path="policies"
              element={
                <Suspense fallback={<PageLoader />}>
                  <PoliciesPage />
                </Suspense>
              }
            />
          </Route>

          {/* CRM */}
          <Route path="crm">
            <Route
              path="contacts"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ContactsPage />
                </Suspense>
              }
            />
            <Route
              path="tasks"
              element={
                <Suspense fallback={<PageLoader />}>
                  <TasksPage />
                </Suspense>
              }
            />
            <Route
              path="deals"
              element={
                <Suspense fallback={<PageLoader />}>
                  <DealsPage />
                </Suspense>
              }
            />
          </Route>

          {/* Prices */}
          <Route
            path="prices"
            element={
              <Suspense fallback={<PageLoader />}>
                <PricesPage />
              </Suspense>
            }
          />

          {/* Documents */}
          <Route
            path="documents"
            element={
              <Suspense fallback={<PageLoader />}>
                <DocumentsPage />
              </Suspense>
            }
          />

          {/* Settings */}
          <Route
            path="settings"
            element={
              <Suspense fallback={<PageLoader />}>
                <SettingsPage />
              </Suspense>
            }
          />

          {/* Admin Routes - Protected by role */}
          <Route path="admin">
            <Route
              path="users"
              element={
                <RoleProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                  <Suspense fallback={<PageLoader />}>
                    <UserManagementPage />
                  </Suspense>
                </RoleProtectedRoute>
              }
            />
          </Route>
        </Route>

        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
