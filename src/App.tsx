import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/domains/auth/contexts/AuthContext';
import { LoginPage } from '@/domains/auth/pages/LoginPage';
import { DashboardPage } from '@/domains/auth/pages/DashboardPage';
import { ProtectedRoute } from '@/domains/auth/components/ProtectedRoute';
import { BrandsListPage } from '@/domains/catalog';
import { ToastContainer } from '@/components/organisms/ToastContainer';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/catalog/brands"
              element={
                <ProtectedRoute requiredRoles={['ADMIN', 'MANAGER']}>
                  <BrandsListPage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <ToastContainer />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
