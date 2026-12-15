/**
 * Hook useBrandsOptimized
 * Enhanced useBrands with debouncing, request deduplication, and efficient caching
 * Prevents excessive API calls while typing and caches recent searches
 */

import { useCallback, useRef, useState, useEffect } from 'react';
import { catalogService } from '@/services';
import { useApiErrorHandler } from '../useApiErrorHandler';
import type { ApiError, PaginatedResponse, Brand } from '@/types';

export interface BrandsListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

interface CacheEntry {
  data: PaginatedResponse<Brand>;
  timestamp: number;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const DEBOUNCE_DELAY = 300; // 300ms

export function useBrandsOptimized() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  
  const { handleError } = useApiErrorHandler();
  
  // Cache and request tracking
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastRequestRef = useRef<string>('');

  const clearError = useCallback(() => setError(null), []);

  const getCacheKey = (params: BrandsListParams): string => {
    return JSON.stringify({
      page: params.page || 1,
      limit: params.limit || 10,
      search: params.search || '',
      isActive: params.isActive,
    });
  };

  const isCacheValid = (entry: CacheEntry): boolean => {
    return Date.now() - entry.timestamp < CACHE_DURATION;
  };

  const fetchBrands = useCallback(
    async (params: BrandsListParams = {}): Promise<void> => {
      const cacheKey = getCacheKey(params);

      // Check if we have valid cached data
      const cached = cacheRef.current.get(cacheKey);
      if (cached && isCacheValid(cached)) {
        setBrands(cached.data.items || []);
        setPagination({
          page: cached.data.page || params.page || 1,
          limit: cached.data.limit || params.limit || 10,
          total: cached.data.total || 0,
        });
        return;
      }

      // Avoid duplicate simultaneous requests
      if (lastRequestRef.current === cacheKey && loading) {
        return;
      }

      lastRequestRef.current = cacheKey;

      // Cancel previous request if still pending
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setLoading(true);
      setError(null);

      try {
        const result: PaginatedResponse<Brand> = await catalogService.getBrands(
          params,
        );

        // Cache the result
        cacheRef.current.set(cacheKey, {
          data: result,
          timestamp: Date.now(),
        });

        // Keep cache size reasonable (max 20 entries)
        if (cacheRef.current.size > 20) {
          const firstKey = cacheRef.current.keys().next().value;
          cacheRef.current.delete(firstKey);
        }

        setBrands(result.items || []);
        setPagination({
          page: result.page || params.page || 1,
          limit: result.limit || params.limit || 10,
          total: result.total || 0,
        });
      } catch (err) {
        // Ignore abort errors
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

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
    [handleError, loading],
  );

  const debouncedFetchBrands = useCallback(
    (params: BrandsListParams = {}) => {
      // Clear existing debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new debounce timer
      debounceTimerRef.current = setTimeout(() => {
        fetchBrands(params);
      }, DEBOUNCE_DELAY);
    },
    [fetchBrands],
  );

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    brands,
    loading,
    error,
    pagination,
    clearError,
    fetchBrands: debouncedFetchBrands,
    clearCache,
  };
}
