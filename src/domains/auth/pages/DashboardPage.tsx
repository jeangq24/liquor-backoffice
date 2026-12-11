import { useAuth } from '@/domains/auth/hooks/useAuth';
import { AppLayout } from '@/layouts/AppLayout';
import { useNavigate } from 'react-router-dom';
import { Lock, Settings, Link2, Package, BarChart3, ShoppingCart, Users, AlertCircle, Tag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ModuleConfig {
  Icon: LucideIcon;
  name: string;
  description: string;
  status: string;
  gradientStyle: string;
  requiredRoles: ('ADMIN' | 'MANAGER' | 'OPERATOR')[];
  comingSoon?: boolean;
  path?: string;
}

export function DashboardPage() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const allModules: ModuleConfig[] = [
    {
      Icon: Tag,
      name: 'Marcas',
      description: 'Gestionar marcas y SKU',
      status: 'Disponible',
      gradientStyle: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      requiredRoles: ['ADMIN', 'MANAGER'],
      path: '/catalog/brands',
    },
    {
      Icon: Package,
      name: 'Productos',
      description: 'Gestionar catálogo',
      status: 'Próximamente',
      gradientStyle: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
      requiredRoles: ['ADMIN', 'MANAGER'],
      comingSoon: true,
    },
    {
      Icon: BarChart3,
      name: 'Inventario',
      description: 'Rastrear niveles de stock',
      status: 'Próximamente',
      gradientStyle: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
      requiredRoles: ['ADMIN', 'MANAGER', 'OPERATOR'],
      comingSoon: true,
    },
    {
      Icon: ShoppingCart,
      name: 'Pedidos',
      description: 'Procesar pedidos',
      status: 'Próximamente',
      gradientStyle: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
      requiredRoles: ['ADMIN', 'MANAGER', 'OPERATOR'],
      comingSoon: true,
    },
    {
      Icon: Users,
      name: 'Usuarios',
      description: 'Gestionar equipo',
      status: 'Próximamente',
      gradientStyle: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      requiredRoles: ['ADMIN'],
      comingSoon: true,
    },
  ];

  // Filter modules based on user role
  const allowedModules = allModules.filter((module) =>
    user?.role ? module.requiredRoles.includes(user.role as 'ADMIN' | 'MANAGER' | 'OPERATOR') : false
  );

  if (isLoading) {
    return (
      <AppLayout title="Dashboard">
        <div className="flex items-center justify-center min-h-96">
          <div className="animate-spin">
            <div className="h-12 w-12 border-4 border-secondary border-t-primary rounded-full" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout title="Dashboard">
        <div className="bg-danger bg-opacity-10 border border-danger border-opacity-30 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-danger mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm mb-1 text-primary">Error de Autenticación</h3>
              <p className="text-sm text-primary">No se pudo cargar la información del usuario. Por favor, inicia sesión nuevamente.</p>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Dashboard">
      {/* Welcome Section */}
      <div
        className="rounded-xl shadow-lg p-8 mb-8 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(90deg, #1f2937 0%, #111827 100%)' }}
      >
        <div className="absolute right-0 top-0 w-40 h-40 bg-secondary opacity-10 rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">¡Bienvenido, {user.fullName || 'Admin'}!</h2>
            <p className="text-gray-100">
              Has iniciado sesión como{' '}
              <span className="font-semibold text-secondary">{user.role || 'GUEST'}</span>
            </p>
          </div>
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
            <Lock className="w-8 h-8 text-secondary opacity-70" />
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
            <Settings className="w-8 h-8 text-info opacity-70" />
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
            <Link2 className="w-8 h-8 text-warning opacity-70" />
          </div>
          <p className="text-xs text-gray-500 mt-3">localhost:3000</p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div
          className="border-b border-gray-200 px-6 py-4"
          style={{ background: 'linear-gradient(90deg, #1f2937 0%, #111827 100%)' }}
        >
          <h3 className="text-lg font-bold text-white">Módulos Disponibles</h3>
        </div>

        {allowedModules.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
            {allowedModules.map((module) => {
              const IconComponent = module.Icon;
              const isClickable = !module.comingSoon && module.path;
              
              return (
                <div
                  key={module.name}
                  onClick={() => isClickable && navigate(module.path!)}
                  className={`border border-gray-200 rounded-lg p-6 hover:shadow-md hover:border-secondary transition-all duration-200 group ${
                    isClickable ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div
                    className="inline-flex items-center justify-center p-3 rounded-lg text-white mb-3 group-hover:scale-110 transition-transform"
                    style={{ background: module.gradientStyle }}
                  >
                    <IconComponent width={32} height={32} strokeWidth={2} />
                  </div>
                  <h4 className="font-bold text-primary mb-1 text-base">{module.name}</h4>
                  <p className="text-sm text-gray-700 mb-3">{module.description}</p>
                  <span className="inline-block px-3 py-1.5 bg-secondary text-white text-xs font-semibold rounded-full">
                    {module.status}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6">
            <div className="bg-info bg-opacity-10 border border-info border-opacity-30 rounded-lg p-6 text-center">
              <AlertCircle className="w-8 h-8 text-info mx-auto mb-3" />
              <h4 className="font-semibold text-primary mb-2">Acceso Restringido</h4>
              <p className="text-sm text-gray-700">
                Tu rol actual no tiene acceso a ningún módulo. Contacta al administrador para obtener permisos adicionales.
              </p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
