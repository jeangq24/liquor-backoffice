import { Link, useLocation } from 'react-router-dom';
import React from 'react';

export interface NavLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}

export function NavLink({ to, icon, label, badge, disabled = false, onClick }: NavLinkProps) {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(to + '/');

  if (disabled) {
    return (
      <div className="px-4 py-2 flex items-center gap-3 text-gray-400 cursor-not-allowed opacity-50">
        <div className="w-5 h-5 flex items-center justify-center text-lg">{icon}</div>
        <span className="font-medium text-sm">{label}</span>
        {badge && <div className="ml-auto">{badge}</div>}
      </div>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`px-4 py-2 flex items-center gap-3 rounded-lg transition-all duration-200 group ${
        isActive
          ? 'bg-secondary text-white shadow-md'
          : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      <div className={`w-5 h-5 flex items-center justify-center text-lg ${
        isActive ? 'scale-110' : 'group-hover:scale-110'
      } transition-transform`}>
        {icon}
      </div>
      <span className="font-medium text-sm">{label}</span>
      {badge && <div className={`ml-auto ${isActive ? 'text-white' : 'text-gray-500'}`}>{badge}</div>}
    </Link>
  );
}
