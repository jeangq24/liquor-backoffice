/**
 * HTTP client utility for backend communication
 * Handles responses from BFF which wraps data in { success, data, timestamp } format
 */

import type { ApiError, ApiResponse } from '@/types';
import { ErrorCode, HTTP_STATUS, API_TIMEOUT } from '@/utils/constants';

export interface FetchOptions extends RequestInit {
  timeout?: number;
}

interface BFFResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp?: string;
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

    // Parse response from BFF
    const bffResponse: BFFResponse<T> = await response.json();

    // BFF wraps response in { success, data, timestamp } format
    // We need to unwrap it to match our ApiResponse contract
    if (bffResponse.success && bffResponse.data) {
      return {
        success: true,
        data: bffResponse.data,
      };
    }

    // If BFF says success but no data, it's an error
    if (!bffResponse.success) {
      return {
        success: false,
        error: bffResponse.error || {
          code: ErrorCode.SERVER_ERROR,
          message: 'Unknown error',
          statusCode: response.status,
        },
      };
    }

    // Fallback: return whatever data we got
    return {
      success: true,
      data: bffResponse.data,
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
