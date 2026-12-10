/**
 * Catalog domain types
 * Types for products, brands, categories from the Catalog service
 */

export interface Brand {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  parentId?: string;
  description?: string;
  sortOrder?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  volume?: number;
  unit?: string;
  priceCOP: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  isPrimary?: boolean;
  sortOrder?: number;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
  brandId: string;
  isActive: boolean;
  images?: ProductImage[];
  variants?: ProductVariant[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandListRequest {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface CategoryListRequest {
  page?: number;
  limit?: number;
  parentId?: string;
  isActive?: boolean;
}

export interface ProductListRequest {
  page?: number;
  limit?: number;
  categoryId?: string;
  brandId?: string;
  search?: string;
  isActive?: boolean;
}

export interface CategoryTreeNode extends Category {
  children?: CategoryTreeNode[];
}
