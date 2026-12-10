/**
 * Commerce domain types
 * Types for orders and payments from the Commerce service
 */

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'READY_TO_SHIP'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export type DeliveryType = 'HOME_DELIVERY' | 'PICKUP';

export interface OrderItem {
  id: string;
  orderId: string;
  productVariantId: string;
  productName?: string;
  quantity: number;
  priceCOP: string;
  subtotalCOP: string;
}

export interface Payment {
  id: string;
  orderId: string;
  status: PaymentStatus;
  method?: string;
  amountCOP: string;
  reference?: string;
  processedAt?: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  status: OrderStatus;
  items?: OrderItem[];
  payment?: Payment;
  deliveryType?: DeliveryType;
  deliveryAddress?: string;
  totalCOP: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderListRequest {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  customerId?: string;
}

export interface OrderDetailRequest {
  orderId: string;
}
