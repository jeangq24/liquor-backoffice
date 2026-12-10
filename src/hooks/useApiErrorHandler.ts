/**
 * Hook para manejar errores de API
 * Gestiona errores 401 (sesión expirada) y 403 (permiso insuficiente)
 * Proporciona mensajes amigables sin exponer detalles técnicos sensibles
 */

import { useCallback } from 'react';
import { useAuth } from '@/domains/auth/hooks/useAuth';
import type { ApiError } from '@/types';
import { ErrorCode, HTTP_STATUS } from '@/utils/constants';

export interface ErrorHandler {
  code: string;
  message: string;
  isRecoverable: boolean;
  action?: () => void;
}

export function useApiErrorHandler() {
  const { logout } = useAuth();

  const handleError = useCallback(
    (error: ApiError | undefined): ErrorHandler => {
      if (!error) {
        return {
          code: ErrorCode.UNKNOWN,
          message: 'An unexpected error occurred. Please try again.',
          isRecoverable: true,
        };
      }

      // Handle 401 Unauthorized — Session expired
      if (
        error.code === ErrorCode.UNAUTHORIZED ||
        error.statusCode === HTTP_STATUS.UNAUTHORIZED
      ) {
        return {
          code: ErrorCode.UNAUTHORIZED,
          message: 'Your session has expired. Please sign in again.',
          isRecoverable: false,
          action: logout,
        };
      }

      // Handle 403 Forbidden — Insufficient permissions
      if (
        error.code === ErrorCode.FORBIDDEN ||
        error.statusCode === HTTP_STATUS.FORBIDDEN
      ) {
        return {
          code: ErrorCode.FORBIDDEN,
          message:
            'You do not have permission to perform this action. Contact your administrator if you believe this is an error.',
          isRecoverable: true,
        };
      }

      // Handle network errors
      if (error.code === ErrorCode.NETWORK_ERROR) {
        return {
          code: ErrorCode.NETWORK_ERROR,
          message:
            'Network error. Please check your connection and try again.',
          isRecoverable: true,
        };
      }

      // Handle validation errors
      if (error.code === ErrorCode.VALIDATION_ERROR) {
        return {
          code: ErrorCode.VALIDATION_ERROR,
          message: error.message || 'Please check your input and try again.',
          isRecoverable: true,
        };
      }

      // Handle server errors
      if (
        error.code === ErrorCode.SERVER_ERROR ||
        error.statusCode === HTTP_STATUS.INTERNAL_SERVER_ERROR
      ) {
        return {
          code: ErrorCode.SERVER_ERROR,
          message:
            'Server error. Please try again later or contact support if the problem persists.',
          isRecoverable: true,
        };
      }

      // Handle 404 Not Found
      if (error.statusCode === HTTP_STATUS.NOT_FOUND) {
        return {
          code: ErrorCode.NOT_FOUND,
          message: 'The requested resource was not found.',
          isRecoverable: true,
        };
      }

      // Default error handling
      return {
        code: error.code || ErrorCode.UNKNOWN,
        message:
          error.message || 'An error occurred. Please try again later.',
        isRecoverable: true,
      };
    },
    [logout],
  );

  return { handleError };
}
