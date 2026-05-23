/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'shopper' | 'vendor' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  phone?: string;
  address?: string;
  storeName?: string;
  storeDescription?: string;
  storeLogo?: string;
  hasCompletedOnboarding?: boolean;
  storeRating?: number;
  storeReviewsCount?: number;
  createdAt: string;
}

export interface StoreReview {
  id: string;
  vendorId: string;
  shopperId: string;
  shopperName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number; // percentage
  category: string;
  image: string;
  rating: number;
  reviewsCount: number;
  vendorId: string;
  vendorName: string;
  stock: number;
  brand: string;
  createdAt: string;
  isApproved: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  title: string;
  image: string;
  price: number; // price at checkout
  originalPrice: number;
  quantity: number;
  vendorId: string;
}

export interface Order {
  id: string;
  shopperId: string;
  shopperName: string;
  shopperEmail: string;
  items: OrderItem[];
  vendorIds?: string[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'card' | 'cash_on_delivery' | 'cash' | 'bank_transfer';
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
  };
  createdAt: string;
}

export type CategoryKey = 
  | 'groceries'
  | 'phones'
  | 'laptops'
  | 'fashion'
  | 'appliances'
  | 'electronics'
  | 'beauty'
  | 'gaming'
  | 'accessories';

export interface CategoryInfo {
  id: CategoryKey;
  name: string;
  iconName: string;
}
