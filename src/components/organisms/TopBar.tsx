import { useAuth } from '@/domains/auth/hooks/useAuth';
import { Menu, LogOut } from 'lucide-react';

export interface TopBarProps {
  onMenuClick?: () => void;
  title?: string;
}

export function TopBar({ onMenuClick, title }: TopBarProps) {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Menú"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>

        {/* Title */}
        {title && (
          <div className="flex-1 lg:flex-none">
            <h1 className="text-lg font-semibold text-gray-900 truncate">{title}</h1>
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* User info and actions */}
        <div className="flex items-center gap-4">
          {/* User display */}
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-gray-900">{user?.fullName || user?.email}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{user?.role || 'GUEST'}</p>
          </div>

          {/* Logout button */}
          <button
            onClick={logout}
            className="px-4 py-2 bg-secondary text-white hover:bg-secondary-dark font-semibold text-sm rounded-lg transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-4 h-4 text-white" />
            <span>Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
