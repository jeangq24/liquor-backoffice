import { useAuth } from '@/domains/auth/hooks/useAuth';
import { NavLink } from '@/components/atoms/NavLink';
import { Badge } from '@/components/atoms/Badge';
import { Package } from 'lucide-react';
import React from 'react';

export interface NavModule {
  id: string;
  label: string;
  icon: React.ReactNode;
  to: string;
  requiredRoles?: ('ADMIN' | 'MANAGER' | 'OPERATOR')[];
  badge?: React.ReactNode;
  disabled?: boolean;
}

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  modules: NavModule[];
}

export function Sidebar({ isOpen = true, onClose, modules }: SidebarProps) {
  const { user } = useAuth();

  const hasAccess = (requiredRoles?: string[]) => {
    if (!user || !requiredRoles || requiredRoles.length === 0) return true;
    return requiredRoles.includes(user.role);
  };

  const visibleModules = modules.filter((m) => hasAccess(m.requiredRoles));

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-30"
          onClick={onClose}
        />
      )}

      {/* Sidebar - fixed height full viewport */}
      <aside className={`fixed lg:relative inset-y-0 left-0 w-64 h-screen lg:h-screen bg-white border-r border-gray-200 shadow-lg lg:shadow-none z-40 transform transition-transform duration-200 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-secondary">LicoresYaaa</h1>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Admin</p>
              </div>
            </div>
          </div>

          {/* Navigation - scrollable */}
          <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-2">
            {visibleModules.length > 0 ? (
              visibleModules.map((module) => (
                <NavLink
                  key={module.id}
                  to={module.to}
                  icon={module.icon}
                  label={module.label}
                  badge={module.badge}
                  disabled={module.disabled}
                  onClick={onClose}
                />
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">Sin módulos disponibles</p>
              </div>
            )}
          </nav>

          {/* Footer - fixed */}
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 flex-shrink-0">
            <p className="text-xs text-gray-500 text-center">
              © 2026 LicoresYaaa Admin
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
