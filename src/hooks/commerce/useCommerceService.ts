/**
 * Hook useInventoryService
 * Wrapper tipado para operaciones del servicio de Inventario con error handling
 */

import { useCallback, useState } from 'react';
import { inventoryService } from '@/services';
import { useApiErrorHandler } from '../useApiErrorHandler';
import type { ApiError } from '@/types';

export function useInventoryService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const { handleError } = useApiErrorHandler();

  const clearError = useCallback(() => setError(null), []);

  const getLocations = useCallback(
    async (params?: any) => {
      setLoading(true);
      setError(null);
      try {
        return await inventoryService.getLocations(params);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch locations',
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

  const getLocationById = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        return await inventoryService.getLocationById(id);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch location',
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

  const getBalances = useCallback(
    async (params?: any) => {
      setLoading(true);
      setError(null);
      try {
        return await inventoryService.getBalances(params);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch balances',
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

  const getBalanceById = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        return await inventoryService.getBalanceById(id);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch balance',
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

  const getStockLevelsByVariant = useCallback(
    async (productVariantId: string) => {
      setLoading(true);
      setError(null);
      try {
        return await inventoryService.getStockLevelsByVariant(productVariantId);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch stock levels',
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

  const getStockLevelsByLocation = useCallback(
    async (locationId: string) => {
      setLoading(true);
      setError(null);
      try {
        return await inventoryService.getStockLevelsByLocation(locationId);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch location stock levels',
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
    getLocations,
    getLocationById,
    getBalances,
    getBalanceById,
    getStockLevelsByVariant,
    getStockLevelsByLocation,
  };
}
