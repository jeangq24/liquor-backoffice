/**
 * Hook useBrands
 * Specialized hook for managing brands list with pagination and filters
 * Implements BO-11 requirements: list, filter, pagination, error/loading states
 */

import { useCallback, useState } from 'react';
import { catalogService } from '@/services';
import { useApiErrorHandler } from '../useApiErrorHandler';
import type { ApiError, PaginatedResponse, Brand } from '@/types';

export interface BrandsListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export function useBrands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const { handleError } = useApiErrorHandler();

  const clearError = useCallback(() => setError(null), []);

  const fetchBrands = useCallback(
    async (params: BrandsListParams = {}): Promise<void> => {
      setLoading(true);
      setError(null);
      try {
        const result: PaginatedResponse<Brand> = await catalogService.getBrands(
          params,
        );
        setBrands(result.items || []);
        setPagination({
          page: result.page || params.page || 1,
          limit: result.limit || params.limit || 10,
          total: result.total || 0,
        });
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message:
            err instanceof Error ? err.message : 'Failed to fetch brands',
        };
        setError(apiError);
        handleError(apiError);
      } finally {
        setLoading(false);
      }
    },
    [handleError],
  );

  return {
    brands,
    loading,
    error,
    pagination,
    clearError,
    fetchBrands,
  };
}
