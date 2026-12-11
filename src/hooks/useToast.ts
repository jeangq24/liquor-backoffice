/**
 * useToast Hook
 * Global toast notification management
 */

import { useToastStore } from '@/stores/toastStore';
import type { ToastVariant } from '@/components/atoms/Toast';

interface ToastOptions {
  title: string;
  message?: string;
  duration?: number;
}

export function useToast() {
  const addToast = useToastStore((state) => state.addToast);
  const removeToast = useToastStore((state) => state.removeToast);

  const toast = (variant: ToastVariant, options: ToastOptions) => {
    const id = `${variant}-${Date.now()}-${Math.random()}`;
    addToast({
      id,
      variant,
      title: options.title,
      message: options.message,
      duration: options.duration ?? 4000,
    });
    return id;
  };

  return {
    success: (options: ToastOptions) => toast('success', options),
    error: (options: ToastOptions) => toast('error', options),
    warning: (options: ToastOptions) => toast('warning', options),
    info: (options: ToastOptions) => toast('info', options),
    removeToast,
  };
}
