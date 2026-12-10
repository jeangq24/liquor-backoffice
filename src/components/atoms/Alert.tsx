import React from 'react';
import { Info, CheckCircle, AlertCircle, XCircle, X } from 'lucide-react';

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  message: string;
  onClose?: () => void;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    { variant = 'info', title, message, onClose },
    ref,
  ) => {
    const variantClasses = {
      info: 'bg-info bg-opacity-10 text-primary border border-info border-opacity-30',
      success: 'bg-secondary bg-opacity-10 text-primary border border-secondary border-opacity-30',
      warning: 'bg-warning bg-opacity-10 text-primary border border-warning border-opacity-30',
      danger: 'bg-danger bg-opacity-10 text-primary border border-danger border-opacity-30',
    };

    const getIcon = () => {
      switch (variant) {
        case 'info':
          return <Info className="w-5 h-5 flex-shrink-0 text-info" />;
        case 'success':
          return <CheckCircle className="w-5 h-5 flex-shrink-0 text-secondary" />;
        case 'warning':
          return <AlertCircle className="w-5 h-5 flex-shrink-0 text-warning" />;
        case 'danger':
          return <XCircle className="w-5 h-5 flex-shrink-0 text-danger" />;
        default:
          return null;
      }
    };

    return (
      <div
        ref={ref}
        className={`rounded-lg p-4 ${variantClasses[variant]}`}
        role="alert"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {getIcon()}
            <div>
              {title && <h3 className="font-semibold text-sm mb-1 text-primary">{title}</h3>}
              <p className="text-sm text-primary">{message}</p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="ml-2 inline-flex text-primary hover:opacity-75 flex-shrink-0"
              aria-label="Dismiss alert"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  },
);

Alert.displayName = 'Alert';
