/**
 * ToastContainer Component
 * Displays all active toast notifications
 */

import { useToastStore } from '@/stores/toastStore';
import { Toast } from '@/components/atoms/Toast';

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-6 right-6 z-50 space-y-3 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast
            id={toast.id}
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            onClose={removeToast}
            duration={toast.duration}
          />
        </div>
      ))}
    </div>
  );
}
