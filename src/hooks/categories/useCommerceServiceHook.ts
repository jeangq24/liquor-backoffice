/**
 * Hook useCommerceService
 * Wrapper tipado para operaciones del servicio de Comercio con error handling
 */

import { useCallback, useState } from 'react';
import { commerceService } from '@/services';
import { useApiErrorHandler } from './useApiErrorHandler';
import type { ApiError } from '@/types';

export function useCommerceServiceHook() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const { handleError } = useApiErrorHandler();

  const clearError = useCallback(() => setError(null), []);

  const getOrders = useCallback(
    async (params?: any) => {
      setLoading(true);
      setError(null);
      try {
        return await commerceService.getOrders(params);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch orders',
        };
        setError(apiError);
        handleError(apiError);
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    [handleError],
  );

  const getOrderById = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        return await commerceService.getOrderById(id);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch order',
        };
        setError(apiError);
        handleError(apiError);
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    [handleError],
  );

  const updateOrderStatus = useCallback(
    async (id: string, status: string) => {
      setLoading(true);
      setError(null);
      try {
        return await commerceService.updateOrderStatus(id, status);
      } catch (err) {
        const apiError: ApiError = {
          code: 'UPDATE_ERROR',
          message: err instanceof Error ? err.message : 'Failed to update order status',
        };
        setError(apiError);
        handleError(apiError);
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    [handleError],
  );

  const cancelOrder = useCallback(
    async (id: string, reason?: string) => {
      setLoading(true);
      setError(null);
      try {
        return await commerceService.cancelOrder(id, reason);
      } catch (err) {
        const apiError: ApiError = {
          code: 'CANCEL_ERROR',
          message: err instanceof Error ? err.message : 'Failed to cancel order',
        };
        setError(apiError);
        handleError(apiError);
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    [handleError],
  );

  return {
    loading,
    error,
    clearError,
    getOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder,
  };
}
