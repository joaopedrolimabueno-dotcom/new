import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AccessControl } from './components/auth/AccessControl';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import AdminLogin from './pages/auth/AdminLogin';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/app/Dashboard';
import Obras from './pages/app/Obras';
import ObraDetail from './pages/app/ObraDetail';
import ObraFinalizadaDetail from './pages/app/ObraFinalizadaDetail';
import Financeiro from './pages/app/Financeiro';
import Contratos from './pages/app/Contratos';
import Perfil from './pages/app/Perfil';
import { useAuth } from './hooks/useAuth';
import { SubscriptionPage } from './pages/subscription/SubscriptionPage';
import { SubscriptionSuccessPage } from './pages/subscription/SubscriptionSuccessPage';
import { RenewSubscriptionPage } from './pages/subscription/RenewSubscriptionPage';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AppProvider>
        <Router>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
          <Route path="/signup" element={user ? <Navigate to="/" replace /> : <SignupPage />} />
          <Route path="/forgot-password" element={user ? <Navigate to="/" replace /> : <ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/renew-subscription" element={
            <ProtectedRoute>
              <RenewSubscriptionPage />
            </ProtectedRoute>
          } />

          <Route path="/subscription/success" element={
            <ProtectedRoute>
              <SubscriptionSuccessPage />
            </ProtectedRoute>
          } />

          <Route path="/" element={
            <ProtectedRoute>
              <AccessControl>
                <Layout />
              </AccessControl>
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="obras" element={<Obras />} />
            <Route path="obra/:id" element={<ObraDetail />} />
            <Route path="obras-finalizadas/:id" element={<ObraFinalizadaDetail />} />
            <Route path="financeiro" element={<Financeiro />} />
            <Route path="contratos" element={<Contratos />} />
            <Route path="perfil" element={<Perfil />} />
          </Route>

          <Route
            path="/subscription"
            element={
              <ProtectedRoute>
                <AccessControl>
                  <SubscriptionPage />
                </AccessControl>
              </ProtectedRoute>
            }
          />
        </Routes>
        </Router>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
