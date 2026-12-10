/**
 * Hook useCatalogService
 * Wrapper tipado para operaciones del servicio de Catálogo con error handling
 */

import { useCallback, useState } from 'react';
import { catalogService } from '@/services';
import { useApiErrorHandler } from './useApiErrorHandler';
import type { ApiError, PaginatedResponse, Brand, Category, Product } from '@/types';

export function useCatalogService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const { handleError } = useApiErrorHandler();

  const clearError = useCallback(() => setError(null), []);

  const getBrands = useCallback(
    async (params?: any): Promise<PaginatedResponse<Brand>> => {
      setLoading(true);
      setError(null);
      try {
        return await catalogService.getBrands(params);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch brands',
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

  const getBrandById = useCallback(
    async (id: string): Promise<Brand> => {
      setLoading(true);
      setError(null);
      try {
        return await catalogService.getBrandById(id);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch brand',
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

  const getCategories = useCallback(
    async (params?: any): Promise<PaginatedResponse<Category>> => {
      setLoading(true);
      setError(null);
      try {
        return await catalogService.getCategories(params);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch categories',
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

  const getCategoryTree = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      return await catalogService.getCategoryTree();
    } catch (err) {
      const apiError: ApiError = {
        code: 'FETCH_ERROR',
        message: err instanceof Error ? err.message : 'Failed to fetch category tree',
      };
      setError(apiError);
      handleError(apiError);
      throw apiError;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const getCategoryById = useCallback(
    async (id: string): Promise<Category> => {
      setLoading(true);
      setError(null);
      try {
        return await catalogService.getCategoryById(id);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch category',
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

  const getProducts = useCallback(
    async (params?: any): Promise<PaginatedResponse<Product>> => {
      setLoading(true);
      setError(null);
      try {
        return await catalogService.getProducts(params);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch products',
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

  const getProductById = useCallback(
    async (id: string): Promise<Product> => {
      setLoading(true);
      setError(null);
      try {
        return await catalogService.getProductById(id);
      } catch (err) {
        const apiError: ApiError = {
          code: 'FETCH_ERROR',
          message: err instanceof Error ? err.message : 'Failed to fetch product',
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
    getBrands,
    getBrandById,
    getCategories,
    getCategoryTree,
    getCategoryById,
    getProducts,
    getProductById,
  };
}
