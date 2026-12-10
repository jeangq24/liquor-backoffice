import React from 'react';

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
      info: 'bg-blue-50 text-info border-info/30',
      success: 'bg-green-50 text-success border-success/30',
      warning: 'bg-yellow-50 text-warning border-warning/30',
      danger: 'bg-red-50 text-danger border-danger/30',
    };

    return (
      <div
        ref={ref}
        className={`rounded-md border p-4 ${variantClasses[variant]}`}
        role="alert"
      >
        <div className="flex items-start justify-between">
          <div>
            {title && <h3 className="font-medium">{title}</h3>}
            <p className="text-sm">{message}</p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="ml-4 inline-flex text-current hover:opacity-75"
              aria-label="Dismiss alert"
            >
              <span className="text-lg">×</span>
            </button>
          )}
        </div>
      </div>
    );
  },
);

Alert.displayName = 'Alert';
