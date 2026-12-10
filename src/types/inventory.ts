/**
 * Inventory domain types
 * Types for stock management and availability from the Inventory service
 */

export interface Location {
  id: string;
  name: string;
  code?: string;
  type?: 'warehouse' | 'store' | 'distribution-center';
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InventoryBalance {
  id: string;
  productVariantId: string;
  locationId: string;
  physicalQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lastCountedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockLevel {
  productVariantId: string;
  productName?: string;
  locationId: string;
  locationName?: string;
  physical: number;
  reserved: number;
  available: number;
}

export interface BalanceListRequest {
  page?: number;
  limit?: number;
  locationId?: string;
  productVariantId?: string;
  isLowStock?: boolean;
}

export interface LocationListRequest {
  page?: number;
  limit?: number;
  type?: string;
  isActive?: boolean;
}
