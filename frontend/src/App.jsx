import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { USER_ROLES } from './constants/roles';
import BrandManagementPage from './pages/BrandManagementPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ProductFormPage from './pages/ProductFormPage';
import SalesTrackingPage from './pages/SalesTrackingPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import UserManagementPage from './pages/UserManagementPage';
import 'react-toastify/dist/ReactToastify.css';

const App = ({ mode, onToggleColorMode }) => {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={<AppLayout mode={mode} onToggleColorMode={onToggleColorMode} />}
            >
              <Route index element={<DashboardPage />} />
              <Route path="sales" element={<SalesTrackingPage />} />

              <Route
                path="products/new"
                element={(
                  <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
                    <ProductFormPage />
                  </ProtectedRoute>
                )}
              />
              <Route
                path="products/:id/edit"
                element={(
                  <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
                    <ProductFormPage />
                  </ProtectedRoute>
                )}
              />
              <Route
                path="brands"
                element={(
                  <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
                    <BrandManagementPage />
                  </ProtectedRoute>
                )}
              />
              <Route
                path="users"
                element={(
                  <ProtectedRoute roles={[USER_ROLES.ADMIN]}>
                    <UserManagementPage />
                  </ProtectedRoute>
                )}
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      <ToastContainer position="top-right" autoClose={2500} newestOnTop theme={mode} />
    </>
  );
};

export default App;
