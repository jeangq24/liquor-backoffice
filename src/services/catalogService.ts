/**
 * Catalog Service
 * Typed client for Catalog microservice endpoints
 * Handles: brands, categories, products
 */

import { httpClient } from './httpClient';
import type { PaginatedResponse } from '@/types';
import type {
  Brand,
  Category,
  CategoryTreeNode,
  Product,
  BrandListRequest,
  CategoryListRequest,
  ProductListRequest,
} from '@/types/catalog';

const BFF_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const catalogService = {
  /**
   * Fetch brands with pagination and optional filtering
   */
  async getBrands(
    params?: BrandListRequest,
  ): Promise<PaginatedResponse<Brand>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.isActive !== undefined)
      queryParams.append('isActive', params.isActive.toString());

    const response = await httpClient<PaginatedResponse<Brand>>(
      `${BFF_URL}/api/v1/catalog/brands?${queryParams.toString()}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch brands');
    }

    return response.data;
  },

  /**
   * Fetch a single brand by ID
   */
  async getBrandById(id: string): Promise<Brand> {
    const response = await httpClient<Brand>(
      `${BFF_URL}/api/v1/catalog/brands/${id}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch brand');
    }

    return response.data;
  },

  /**
   * Fetch categories with pagination and optional filtering
   */
  async getCategories(
    params?: CategoryListRequest,
  ): Promise<PaginatedResponse<Category>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.parentId) queryParams.append('parentId', params.parentId);
    if (params?.isActive !== undefined)
      queryParams.append('isActive', params.isActive.toString());

    const response = await httpClient<PaginatedResponse<Category>>(
      `${BFF_URL}/api/v1/catalog/categories?${queryParams.toString()}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch categories');
    }

    return response.data;
  },

  /**
   * Fetch categories as a hierarchical tree
   */
  async getCategoryTree(): Promise<CategoryTreeNode[]> {
    const response = await httpClient<CategoryTreeNode[]>(
      `${BFF_URL}/api/v1/catalog/categories/tree`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(
        response.error?.message || 'Failed to fetch category tree',
      );
    }

    return response.data;
  },

  /**
   * Fetch a single category by ID
   */
  async getCategoryById(id: string): Promise<Category> {
    const response = await httpClient<Category>(
      `${BFF_URL}/api/v1/catalog/categories/${id}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch category');
    }

    return response.data;
  },

  /**
   * Fetch products with pagination and optional filtering
   */
  async getProducts(
    params?: ProductListRequest,
  ): Promise<PaginatedResponse<Product>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params?.brandId) queryParams.append('brandId', params.brandId);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.isActive !== undefined)
      queryParams.append('isActive', params.isActive.toString());

    const response = await httpClient<PaginatedResponse<Product>>(
      `${BFF_URL}/api/v1/catalog/products?${queryParams.toString()}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch products');
    }

    return response.data;
  },

  /**
   * Fetch a single product by ID with variants and images
   */
  async getProductById(id: string): Promise<Product> {
    const response = await httpClient<Product>(
      `${BFF_URL}/api/v1/catalog/products/${id}`,
      {
        headers: getAuthHeaders(),
      },
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch product');
    }

    return response.data;
  },
};
