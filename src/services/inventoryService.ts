/**
 * Inventory Service
 * Typed client for Inventory microservice endpoints
 * Handles: locations, stock levels, inventory balances
 */

import { httpClient } from './httpClient';
import type { PaginatedResponse } from '@/types';
import type {
  Location,
  InventoryBalance,
  StockLevel,
  BalanceListRequest,
  LocationListRequest,
} from '@/types/inventory';

const BFF_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const inventoryService = {
  /**
   * Fetch locations with pagination and optional filtering
   */
  async getLocations(
    params?: LocationListRequest,
  ): Promise<PaginatedResponse<Location>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.type) queryParams.append('type', params.type);
    if (params?.isActive !== undefined)
      queryParams.append('isActive', params.isActive.toString());

    const response = await httpClient<PaginatedResponse<Location>>(
      `${BFF_URL}/api/v1/inventory/locations?${queryParams.toString()}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch locations');
    }

    return response.data;
  },

  /**
   * Fetch a single location by ID
   */
  async getLocationById(id: string): Promise<Location> {
    const response = await httpClient<Location>(
      `${BFF_URL}/api/v1/inventory/locations/${id}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch location');
    }

    return response.data;
  },

  /**
   * Fetch inventory balances with pagination and optional filtering
   */
  async getBalances(
    params?: BalanceListRequest,
  ): Promise<PaginatedResponse<InventoryBalance>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.locationId)
      queryParams.append('locationId', params.locationId);
    if (params?.productVariantId)
      queryParams.append('productVariantId', params.productVariantId);
    if (params?.isLowStock !== undefined)
      queryParams.append('isLowStock', params.isLowStock.toString());

    const response = await httpClient<PaginatedResponse<InventoryBalance>>(
      `${BFF_URL}/api/v1/inventory/balances?${queryParams.toString()}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch balances');
    }

    return response.data;
  },

  /**
   * Fetch a single balance by ID
   */
  async getBalanceById(id: string): Promise<InventoryBalance> {
    const response = await httpClient<InventoryBalance>(
      `${BFF_URL}/api/v1/inventory/balances/${id}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch balance');
    }

    return response.data;
  },

  /**
   * Fetch stock levels for a specific product variant across all locations
   */
  async getStockLevelsByVariant(
    productVariantId: string,
  ): Promise<StockLevel[]> {
    const response = await httpClient<StockLevel[]>(
      `${BFF_URL}/api/v1/inventory/stock/variant/${productVariantId}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(
        response.error?.message || 'Failed to fetch stock levels',
      );
    }

    return response.data;
  },

  /**
   * Fetch stock level for a specific location
   */
  async getStockLevelsByLocation(
    locationId: string,
  ): Promise<PaginatedResponse<StockLevel>> {
    const response = await httpClient<PaginatedResponse<StockLevel>>(
      `${BFF_URL}/api/v1/inventory/stock/location/${locationId}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(
        response.error?.message || 'Failed to fetch location stock levels',
      );
    }

    return response.data;
  },
};
