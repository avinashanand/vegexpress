// Core domain model for VegeExpress. Shared by the customer flow, the admin flow,
// and the (swappable) data layer in services/api.ts.

export type Unit = 'kg' | 'g' | 'piece' | 'bunch' | 'dozen';
export type CustomerType = 'retail' | 'business';

export interface Product {
  id: string;
  name: string;
  category: string;
  unit: Unit;
  /** Price per `unit` for individual customers, in INR. */
  retailPrice: number;
  /** Price per `unit` for hotels/restaurants (bulk), in INR. */
  bulkPrice: number;
  /** Quantity increment when adding to cart (e.g. 0.25 for kg, 1 for piece). */
  step: number;
  /** Placeholder visual until real product images are wired. */
  emoji: string;
  stockQty: number;
  inStock: boolean;
  updatedAt: string;
}

export interface Address {
  id: string;
  label: string; // Home, Shop, Restaurant…
  line1: string; // flat / house / building
  locality: string;
  city: string;
  pincode: string;
  landmark?: string;
  lat?: number;
  lng?: number;
}

export interface Customer {
  id: string;
  phone: string;
  name: string;
  type: CustomerType;
  businessName?: string;
  addresses: Address[];
  createdAt: string;
}

export interface CartLine {
  productId: string;
  name: string;
  unit: Unit;
  qty: number;
  unitPrice: number; // resolved for the customer's type at order time
  lineTotal: number;
}

export type OrderStatus = 'placed' | 'confirmed' | 'fulfilled' | 'cancelled';
export type DeliveryType = 'same_day' | 'next_day';

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerType: CustomerType;
  items: CartLine[];
  subtotal: number;
  deliveryType: DeliveryType;
  addressText?: string;
  status: OrderStatus;
  placedAt: string;
  fulfilledAt?: string;
}

/** Price a product for a given customer type. */
export const priceFor = (p: Product, type: CustomerType): number =>
  type === 'business' ? p.bulkPrice : p.retailPrice;

/** Retail = same-day; hotels/restaurants (bulk) = next-day fulfilment. */
export const deliveryFor = (type: CustomerType): DeliveryType =>
  type === 'business' ? 'next_day' : 'same_day';
