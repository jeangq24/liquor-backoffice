/**
 * Toast Store
 * Global state management for toast notifications using Zustand
 */

import { create } from 'zustand';
import type { ToastVariant } from '@/components/atoms/Toast';

export interface ToastMessage {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
  duration: number;
}

interface ToastStoreState {
  toasts: ToastMessage[];
  addToast: (toast: ToastMessage) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStoreState>((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, toast],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
