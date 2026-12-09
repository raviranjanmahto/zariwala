import type { SoldAsOption } from '@/config/shop.config';

export interface ProductImageItem {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface SerializedProduct {
  id: string;
  designNumber: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  fabric: string;
  workType: string;
  colors: string[];
  images: ProductImageItem[];
  soldAs: SoldAsOption;
  retailPrice: number;
  wholesalePrice: number;
  moq: number;
  stockQty: number;
  lowStockThreshold: number;
  published: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedOrderItem {
  productId: string;
  designNumber: string;
  name: string;
  color: string;
  soldAs: SoldAsOption;
  pricingTier: 'retail' | 'wholesale';
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus = 'New' | 'Confirmed' | 'Dispatched' | 'Done';

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerCity: string;
  customerPhone: string;
  businessName: string;
  brokerName: string;
  note: string;
  items: SerializedOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  whatsappMessage: string;
  createdAt: string;
}

export interface SerializedCustomer {
  id: string;
  name: string;
  city: string;
  phone: string;
  businessName: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string;
  notes: string;
}

export interface SerializedStockLog {
  id: string;
  productId: string;
  designNumber: string;
  productName: string;
  change: number;
  previousQty: number;
  newQty: number;
  reason: 'restock' | 'order' | 'adjustment' | 'import';
  note: string;
  actorEmail: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  designNumber: string;
  name: string;
  imageUrl: string;
  color: string;
  soldAs: SoldAsOption;
  pricingTier: 'retail' | 'wholesale';
  retailPrice: number;
  wholesalePrice: number;
  moq: number;
  quantity: number;
  stockQty: number;
}
