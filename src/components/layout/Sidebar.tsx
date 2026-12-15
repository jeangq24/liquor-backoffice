import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tag,
  TrendingUp,
  ShoppingCart,
  CreditCard,
  Users,
} from 'lucide-react';
import { useAuth } from '@/domains/auth/hooks/useAuth';
import { BrandMark } from '../atoms/BrandMark';

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  requiredRoles: ('ADMIN' | 'MANAGER' | 'OPERATOR')[];
}

const navigationItems: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN', 'MANAGER', 'OPERATOR'],
  },
  {
    name: 'Marcas',
    href: '/catalog/brands',
    icon: <Tag className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN', 'MANAGER'],
  },
  {
    name: 'Productos',
    href: '/catalog/products',
    icon: <Package className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN', 'MANAGER'],
  },
  {
    name: 'Inventario',
    href: '/inventory',
    icon: <TrendingUp className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN', 'MANAGER', 'OPERATOR'],
  },
  {
    name: 'Pedidos',
    href: '/orders',
    icon: <ShoppingCart className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN', 'MANAGER', 'OPERATOR'],
  },
  {
    name: 'Pagos',
    href: '/payments',
    icon: <CreditCard className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN', 'MANAGER'],
  },
  {
    name: 'Usuarios',
    href: '/users',
    icon: <Users className="w-5 h-5 text-white" />,
    requiredRoles: ['ADMIN'],
  },
];

export function Sidebar() {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (href: string) => {
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  const allowedItems = navigationItems.filter((item) =>
    user?.role ? item.requiredRoles.includes(user.role as 'ADMIN' | 'MANAGER' | 'OPERATOR') : false
  );

  return (
    <aside className="w-64 bg-primary text-white min-h-screen flex flex-col border-r border-primary-dark sticky top-0">
      {/* Logo Section */}
      <div className="p-6 border-b border-primary-dark">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center">
            <BrandMark variant="isotipo" height={60} label="LicoresYaaa Logo"/>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">LicoresYaaa</h1>
            <p className="text-xs text-gray-300 uppercase tracking-widest font-semibold">
              Backoffice
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {allowedItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                active
                  ? 'bg-secondary text-white shadow-lg scale-105'
                  : 'text-white hover:bg-primary-dark'
              }`}
            >
              <div className={`flex items-center justify-center transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </div>
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-primary-dark text-xs text-gray-400">
        <p>Backoffice v1.0</p>
        <p className="mt-1">Desarrollo</p>
      </div>
    </aside>
  );
}
