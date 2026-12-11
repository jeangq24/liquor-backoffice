import { useAuth } from '@/domains/auth/hooks/useAuth';
import { useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/catalog/brands': 'Marcas',
  '/catalog/products': 'Productos',
  '/inventory': 'Inventario',
  '/orders': 'Pedidos',
  '/payments': 'Pagos',
  '/users': 'Usuarios',
};

export function Header({ title, subtitle }: HeaderProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getTitle = () => {
    if (title) return title;
    
    const currentPath = location.pathname;
    return routeTitles[currentPath] || 'Dashboard';
  };

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
      <div className="px-6 py-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-primary">{getTitle()}</h2>
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-primary">
              {user?.fullName || 'Usuario'}
            </p>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
              {user?.role || 'GUEST'}
            </p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-secondary text-white hover:bg-secondary-dark font-semibold text-sm rounded-lg transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2"
          >
            <LogOut className="w-4 h-4 text-white" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </header>
  );
}
