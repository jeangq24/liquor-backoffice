/**
 * Commerce Service
 * Typed client for Commerce microservice endpoints
 * Handles: orders, payments, order management
 */

import { httpClient } from './httpClient';
import type { PaginatedResponse } from '@/types';
import type { Order, OrderListRequest } from '@/types/commerce';

const BFF_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const commerceService = {
  /**
   * Fetch orders with pagination and optional filtering
   * Note: Commerce currently supports 'status' and 'limit' filters only
   * Date filtering is not yet available in the Commerce API
   */
  async getOrders(
    params?: OrderListRequest,
  ): Promise<PaginatedResponse<Order>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.customerId)
      queryParams.append('customerId', params.customerId);

    const response = await httpClient<PaginatedResponse<Order>>(
      `${BFF_URL}/api/v1/commerce/orders?${queryParams.toString()}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch orders');
    }

    return response.data;
  },

  /**
   * Fetch a single order by ID with full details including items and payment info
   */
  async getOrderById(id: string): Promise<Order> {
    const response = await httpClient<Order>(
      `${BFF_URL}/api/v1/commerce/orders/${id}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch order');
    }

    return response.data;
  },

  /**
   * Update order status (requires ADMIN or MANAGER role)
   * Permitted transitions are managed by the BFF/backend
   */
  async updateOrderStatus(
    id: string,
    status: string,
  ): Promise<Order> {
    const response = await httpClient<Order>(
      `${BFF_URL}/api/v1/commerce/orders/${id}/status`,
      {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to update order status');
    }

    return response.data;
  },

  /**
   * Cancel an order (requires ADMIN or MANAGER role)
   */
  async cancelOrder(id: string, reason?: string): Promise<Order> {
    const response = await httpClient<Order>(
      `${BFF_URL}/api/v1/commerce/orders/${id}/cancel`,
      {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason }),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to cancel order');
    }

    return response.data;
  },
};
