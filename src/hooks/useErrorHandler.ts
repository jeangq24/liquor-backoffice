import { useCallback } from 'react';
import type { ApiError, ErrorCodeType } from '@/types';
import { ErrorCode } from '@/types';

export interface ErrorDetails {
  code: ErrorCodeType;
  message: string;
  details?: Record<string, unknown>;
  statusCode?: number;
}

export function useErrorHandler() {
  const handleError = useCallback((error: unknown): ErrorDetails => {
    if (error instanceof Error) {
      // Handle API errors
      if ('code' in error && 'statusCode' in error) {
        const apiError = error as ApiError;
        return {
          code: (apiError.code as ErrorCodeType) || ErrorCode.UNKNOWN,
          message: apiError.message || 'An error occurred',
          statusCode: apiError.statusCode,
          details: apiError.details,
        };
      }

      // Handle standard errors
      return {
        code: ErrorCode.UNKNOWN,
        message: error.message || 'An unexpected error occurred',
      };
    }

    return {
      code: ErrorCode.UNKNOWN,
      message: 'An unexpected error occurred',
    };
  }, []);

  return { handleError };
}
