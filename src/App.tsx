import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/domains/auth/contexts/AuthContext';
import { useAuth } from '@/domains/auth/hooks/useAuth';
import { LoginPage } from '@/domains/auth/pages/LoginPage';
import { ProtectedRoute } from '@/domains/auth/components/ProtectedRoute';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
              <span className="text-lg">🍷</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-secondary">LicoresYaaa</h1>
              <p className="text-xs text-secondary uppercase tracking-widest font-semibold">Admin</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-primary">{user?.fullName || 'Usuario'}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{user?.role || 'GUEST'}</p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-secondary text-white hover:bg-secondary-dark font-semibold text-sm rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-primary-dark rounded-xl shadow-lg p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 w-40 h-40 bg-secondary opacity-10 rounded-full -mr-20 -mt-20"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2 text-primary">¡Bienvenido, {user?.fullName || 'Admin'}! 👋</h2>
              <p className="text-primary">
                Has iniciado sesión como <span className="font-semibold text-secondary">{user?.role || 'GUEST'}</span>
              </p>
            </div>
            <div className="text-6xl hidden sm:block opacity-20">🍷</div>
          </div>
        </div>

        {/* Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Session Status */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-secondary hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Estado de Sesión</p>
                <p className="text-2xl font-bold text-primary flex items-center gap-2">
                  <span className="w-3 h-3 bg-secondary rounded-full"></span>
                  Activa
                </p>
              </div>
              <div className="text-3xl">🔐</div>
            </div>
            <p className="text-xs text-gray-600 mt-3">JWT expira en 24 horas</p>
          </div>

          {/* Environment */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-info">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Ambiente</p>
                <p className="text-2xl font-bold text-primary">Desarrollo</p>
              </div>
              <div className="text-3xl">⚙️</div>
            </div>
            <p className="text-xs text-gray-500 mt-3">localhost:5173</p>
          </div>

          {/* BFF Status */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-warning">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Estado BFF</p>
                <p className="text-2xl font-bold text-primary flex items-center gap-2">
                  <span className="w-3 h-3 bg-secondary rounded-full"></span>
                  Conectado
                </p>
              </div>
              <div className="text-3xl">🔗</div>
            </div>
            <p className="text-xs text-gray-500 mt-3">localhost:3000</p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4 bg-gradient-to-r from-primary to-primary-dark">
            <h3 className="text-lg font-bold text-white">Módulos Disponibles</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
            {[
              {
                icon: '📦',
                name: 'Productos',
                description: 'Gestionar catálogo',
                status: 'Próximamente',
                color: 'from-secondary to-secondary-dark',
              },
              {
                icon: '📊',
                name: 'Inventario',
                description: 'Rastrear niveles de stock',
                status: 'Próximamente',
                color: 'from-info to-info-light',
              },
              {
                icon: '🛒',
                name: 'Pedidos',
                description: 'Procesar pedidos',
                status: 'Próximamente',
                color: 'from-warning to-warning-light',
              },
              {
                icon: '👥',
                name: 'Usuarios',
                description: 'Gestionar equipo',
                status: 'Próximamente',
                color: 'from-secondary-light to-secondary',
              },
            ].map((module) => (
              <div
                key={module.name}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-md hover:border-secondary transition-all duration-200 group cursor-pointer"
              >
                <div className={`inline-block p-3 rounded-lg bg-gradient-to-br ${module.color} text-white text-2xl mb-3 group-hover:scale-110 transition-transform`}>
                  {module.icon}
                </div>
                <h4 className="font-bold text-primary mb-1 text-base">{module.name}</h4>
                <p className="text-sm text-gray-700 mb-3">{module.description}</p>
                <span className="inline-block px-3 py-1.5 bg-secondary text-white text-xs font-semibold rounded-full">
                  {module.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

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
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
