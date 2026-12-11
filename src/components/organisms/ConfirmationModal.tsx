/**
 * ConfirmationModal
 * Reusable confirmation modal for sensitive operations
 */

import { Button } from '@/components/atoms';
import { AlertTriangle, Check, Info } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger' | 'warning' | 'info';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  if (!isOpen) {
    return null;
  }

  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return <AlertTriangle className="w-5 h-5 text-danger" />;
      case 'info':
        return <Info className="w-5 h-5 text-info" />;
      default:
        return <Check className="w-5 h-5 text-secondary" />;
    }
  };

  const getHeaderBg = () => {
    switch (variant) {
      case 'danger':
        return 'bg-danger/10';
      case 'info':
        return 'bg-info/10';
      default:
        return 'bg-secondary/10';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onCancel} />
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm relative border border-gray-200">
        {/* Header */}
        <div className={`flex items-center gap-3 p-6 border-b border-gray-200 ${getHeaderBg()}`}>
          <div className="flex-shrink-0 p-2.5 rounded-lg" style={{
            backgroundColor: variant === 'danger' ? '#fee2e2' : variant === 'info' ? '#eff6ff' : '#f0fdf4'
          }}>
            {getIcon()}
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-gray-50 p-6 flex gap-3 justify-end rounded-b-xl">
          <Button
            variant="ghost"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : variant === 'info' ? 'primary' : 'primary'}
            onClick={onConfirm}
            isLoading={loading}
            disabled={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
