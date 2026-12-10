/**
 * HTTP client utility for backend communication
 * This will be replaced/enhanced with BFF-specific implementation
 */

import type { ApiError, ApiResponse } from '@/types';
import { ErrorCode, HTTP_STATUS, API_TIMEOUT } from '@/utils/constants';

export interface FetchOptions extends RequestInit {
  timeout?: number;
}

export async function httpClient<T>(
  url: string,
  options: FetchOptions = {},
): Promise<ApiResponse<T>> {
  const { timeout = API_TIMEOUT, ...init } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Handle 401 Unauthorized
    if (response.status === HTTP_STATUS.UNAUTHORIZED) {
      return {
        success: false,
        error: {
          code: ErrorCode.UNAUTHORIZED,
          message: 'Session expired. Please sign in again.',
          statusCode: HTTP_STATUS.UNAUTHORIZED,
        },
      };
    }

    // Handle 403 Forbidden
    if (response.status === HTTP_STATUS.FORBIDDEN) {
      return {
        success: false,
        error: {
          code: ErrorCode.FORBIDDEN,
          message: 'You do not have permission to perform this action.',
          statusCode: HTTP_STATUS.FORBIDDEN,
        },
      };
    }

    // Handle other HTTP errors
    if (!response.ok) {
      let error: ApiError;

      try {
        const errorData = await response.json();
        error = {
          code: errorData.code || ErrorCode.SERVER_ERROR,
          message: errorData.message || 'An error occurred',
          details: errorData.details,
          statusCode: response.status,
        };
      } catch {
        error = {
          code: ErrorCode.SERVER_ERROR,
          message: response.statusText || 'An error occurred',
          statusCode: response.status,
        };
      }

      return {
        success: false,
        error,
      };
    }

    // Handle successful response
    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (err) {
    clearTimeout(timeoutId);

    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        success: false,
        error: {
          code: ErrorCode.NETWORK_ERROR,
          message: 'Request timeout. Please try again.',
        },
      };
    }

    return {
      success: false,
      error: {
        code: ErrorCode.NETWORK_ERROR,
        message: 'Network error. Please check your connection.',
      },
    };
  }
}
