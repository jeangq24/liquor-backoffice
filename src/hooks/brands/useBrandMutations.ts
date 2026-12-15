/**
 * Hook useBrandMutations
 * Specialized hook for managing brand mutations (create, update, activate, deactivate)
 * Implements BO-12 requirements: create, edit, and activate/deactivate brands
 */

import { useCallback, useState } from 'react';
import { catalogService } from '@/services';
import { useApiErrorHandler } from '../useApiErrorHandler';
import type { ApiError, Brand } from '@/types';

export interface CreateBrandPayload {
  name: string;
  slug: string;
  description?: string | null;
  logoPath?: string | null;
}

export interface UpdateBrandPayload {
  name?: string;
  slug?: string;
  description?: string | null;
  logoPath?: string | null;
}

export interface BrandMutationState {
  loading: boolean;
  error: ApiError | null;
}

export function useBrandMutations() {
  const [state, setState] = useState<BrandMutationState>({
    loading: false,
    error: null,
  });
  const { handleError } = useApiErrorHandler();

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const createBrand = useCallback(
    async (payload: CreateBrandPayload): Promise<Brand | null> => {
      setState({ loading: true, error: null });
      try {
        const result = await catalogService.createBrand(payload);
        return result;
      } catch (err) {
        const apiError: ApiError = {
          code: 'CREATE_ERROR',
          message:
            err instanceof Error ? err.message : 'Failed to create brand',
        };
        setState({ loading: false, error: apiError });
        handleError(apiError);
        return null;
      } finally {
        setState((prev) => ({ ...prev, loading: false }));
      }
    },
    [handleError],
  );

  const updateBrand = useCallback(
    async (id: string, payload: UpdateBrandPayload): Promise<Brand | null> => {
      setState({ loading: true, error: null });
      try {
        const result = await catalogService.updateBrand(id, payload);
        return result;
      } catch (err) {
        const apiError: ApiError = {
          code: 'UPDATE_ERROR',
          message:
            err instanceof Error ? err.message : 'Failed to update brand',
        };
        setState({ loading: false, error: apiError });
        handleError(apiError);
        return null;
      } finally {
        setState((prev) => ({ ...prev, loading: false }));
      }
    },
    [handleError],
  );

  const activateBrand = useCallback(
    async (id: string): Promise<Brand | null> => {
      setState({ loading: true, error: null });
      try {
        const result = await catalogService.activateBrand(id);
        return result;
      } catch (err) {
        const apiError: ApiError = {
          code: 'ACTIVATE_ERROR',
          message:
            err instanceof Error ? err.message : 'Failed to activate brand',
        };
        setState({ loading: false, error: apiError });
        handleError(apiError);
        return null;
      } finally {
        setState((prev) => ({ ...prev, loading: false }));
      }
    },
    [handleError],
  );

  const deactivateBrand = useCallback(
    async (id: string): Promise<Brand | null> => {
      setState({ loading: true, error: null });
      try {
        const result = await catalogService.deactivateBrand(id);
        return result;
      } catch (err) {
        const apiError: ApiError = {
          code: 'DEACTIVATE_ERROR',
          message:
            err instanceof Error ? err.message : 'Failed to deactivate brand',
        };
        setState({ loading: false, error: apiError });
        handleError(apiError);
        return null;
      } finally {
        setState((prev) => ({ ...prev, loading: false }));
      }
    },
    [handleError],
  );

  return {
    ...state,
    clearError,
    createBrand,
    updateBrand,
    activateBrand,
    deactivateBrand,
  };
}
