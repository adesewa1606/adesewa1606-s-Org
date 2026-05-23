/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, UserProfile, Order, CartItem, OrderStatus, UserRole } from './types';
import { INITIAL_PRODUCTS } from './mockProducts';
import { StoreReview } from './types';
import { 
  db, 
  auth, 
  isFirebaseActive, 
  handleFirestoreError, 
  OperationType 
} from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  onSnapshot 
} from 'firebase/firestore';

// ----------------------------------------------------
// DYNAMIC DATABASE CONNECTOR SAFETY
// ----------------------------------------------------
function isDbActive(): boolean {
  if (typeof window !== 'undefined' && localStorage.getItem('jumia_use_local_bypass') === 'true') {
    return false;
  }
  return isFirebaseActive && db !== null;
}


// ----------------------------------------------------
// LOCAL STORAGE FALLBACK PROVIDER
// ----------------------------------------------------
const STORAGE_KEYS = {
  PRODUCTS: 'jumia_marketplace_products',
  USERS: 'jumia_marketplace_users',
  ORDERS: 'jumia_marketplace_orders',
  CURRENT_USER: 'jumia_marketplace_current_user',
  REVIEWS: 'jumia_marketplace_reviews',
};

// Initial default user profiles for Sandbox Mode
const DEFAULT_SHOpper: UserProfile = {
  uid: 'shopper-test-uid',
  name: 'Amara Okechukwu',
  email: 'shopper@jumia.com',
  password: 'password123',
  role: 'shopper',
  phone: '08031234567',
  address: '24 Campbell Street, Lagos Island',
  createdAt: new Date().toISOString()
};

const DEFAULT_VENDOR: UserProfile = {
  uid: 'vendor-tech-zone',
  name: 'Slot Tech Store',
  email: 'vendor@jumia.com',
  password: 'password123',
  role: 'vendor',
  storeName: 'Slot Technologies',
  storeDescription: 'Nigeria’s premier retailer of leading mobile phone brands, high-speed laptops, and official accessories.',
  phone: '08129876543',
  address: 'Computer Village, Ikeja, Lagos',
  createdAt: new Date().toISOString()
};

const DEFAULT_ADMIN: UserProfile = {
  uid: 'admin-test-uid',
  name: 'Yusuf Bello',
  email: 'admin@jumia.com',
  password: 'password123',
  role: 'admin',
  phone: '09055554321',
  address: 'Jumia HQ, Kingsway Road, Ikoyi, Lagos',
  createdAt: new Date().toISOString()
};

// Initial default orders
const DEFAULT_ORDERS: Order[] = [
  {
    id: 'ord-10492',
    shopperId: 'shopper-test-uid',
    shopperName: 'Amara Okechukwu',
    shopperEmail: 'shopper@jumia.com',
    items: [
      {
        productId: 'prod-phone-1',
        title: 'Samsung Galaxy A15 (128GB ROM, 6GB RAM)',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80',
        price: 198000,
        originalPrice: 245000,
        quantity: 1,
        vendorId: 'vendor-tech-zone'
      },
      {
        productId: 'prod-groc-1',
        title: 'Golden Penny Semovita - 10kg',
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
        price: 12500,
        originalPrice: 15000,
        quantity: 2,
        vendorId: 'vendor-groc-shop'
      }
    ],
    totalAmount: 223000,
    status: 'delivered',
    paymentMethod: 'cash_on_delivery',
    shippingAddress: {
      name: 'Amara Okechukwu',
      phone: '08031234567',
      address: '24 Campbell Street, Lagos Island',
      city: 'Lagos Island',
      state: 'Lagos'
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() // 2 days ago
  },
  {
    id: 'ord-10495',
    shopperId: 'shopper-test-uid',
    shopperName: 'Amara Okechukwu',
    shopperEmail: 'shopper@jumia.com',
    items: [
      {
        productId: 'prod-elec-1',
        title: 'Oraimo BoomPop Over-Ear Wireless Headphone',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
        price: 22000,
        originalPrice: 30000,
        quantity: 1,
        vendorId: 'vendor-tech-zone'
      }
    ],
    totalAmount: 22000,
    status: 'processing',
    paymentMethod: 'card',
    shippingAddress: {
      name: 'Amara Okechukwu',
      phone: '08031234567',
      address: '24 Campbell Street, Lagos Island',
      city: 'Lagos Island',
      state: 'Lagos'
    },
    createdAt: new Date().toISOString()
  }
];

export function initLocalStorageDB() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([DEFAULT_SHOpper, DEFAULT_VENDOR, DEFAULT_ADMIN]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
  }
  // Auto-login disabled - starting as a guest is required for proper authentication

}

// Initial fire-up
if (typeof window !== 'undefined') {
  initLocalStorageDB();
}

// ----------------------------------------------------
// DATABASE ACCESS APIS (Dual Mode: Live Cloud vs. Sim)
// ----------------------------------------------------

export async function fetchAllProducts(): Promise<Product[]> {
  if (isDbActive()) {
    const colName = 'products';
    try {
      const q = query(collection(db, colName), where('isApproved', '==', true));
      const querySnapshot = await getDocs(q);
      const items: Product[] = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      // If Firestore is empty (new database), populate it with init data for immediate viewability
      if (items.length === 0) {
        console.log('Firestore products collection is empty. Bootstrapping initial products.');
        try {
          if (auth?.currentUser) {
            for (const p of INITIAL_PRODUCTS) {
              await setDoc(doc(db, colName, p.id), p);
            }
          }
        } catch (bootstrapError) {
          console.warn('Failed to bootstrap Firestore products (unauthorized/guest). Swallowing error gracefully.', bootstrapError);
        }
        return INITIAL_PRODUCTS;
      }
      return items;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const local = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return local ? JSON.parse(local) : INITIAL_PRODUCTS;
  }
}

export async function fetchAdminProducts(): Promise<Product[]> {
  // Fetch all products (approved or pending)
  if (isDbActive()) {
    const colName = 'products';
    try {
      const querySnapshot = await getDocs(collection(db, colName));
      const items: Product[] = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      return items;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const local = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return local ? JSON.parse(local) : INITIAL_PRODUCTS;
  }
}

export async function addProduct(product: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
  const newProduct: Product = {
    ...product,
    id: `prod-${Date.now()}`,
    createdAt: new Date().toISOString()
  };

  if (isDbActive()) {
    const colName = 'products';
    try {
      await setDoc(doc(db, colName, newProduct.id), newProduct);
      return newProduct;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${colName}/${newProduct.id}`);
    }
  } else {
    const currentList = await fetchAllProducts();
    const newList = [newProduct, ...currentList];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(newList));
    return newProduct;
  }
}

export async function updateProduct(productId: string, updates: Partial<Product>): Promise<Product> {
  if (isDbActive()) {
    const colName = 'products';
    try {
      const ref = doc(db, colName, productId);
      await updateDoc(ref, updates);
      const snapshot = await getDoc(ref);
      return { id: snapshot.id, ...snapshot.data() } as Product;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${colName}/${productId}`);
    }
  } else {
    const currentList = await fetchAllProducts();
    const updated = currentList.map(p => p.id === productId ? { ...p, ...updates } : p);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
    const final = updated.find(p => p.id === productId);
    if (!final) throw new Error('Product not found');
    return final;
  }
}

export async function deleteProduct(productId: string): Promise<boolean> {
  if (isDbActive()) {
    const colName = 'products';
    try {
      await deleteDoc(doc(db, colName, productId));
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${colName}/${productId}`);
    }
  } else {
    const currentList = await fetchAllProducts();
    const filtered = currentList.filter(p => p.id !== productId);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
    return true;
  }
}

// ----------------------------------------------------
// USER PROFILE APIS
// ----------------------------------------------------

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const isLocalUid = uid.startsWith('user-') || uid.startsWith('google-');
  if (isDbActive() && !isLocalUid) {
    const colName = 'users';
    try {
      const snapshot = await getDoc(doc(db, colName, uid));
      if (snapshot.exists()) {
        return snapshot.data() as UserProfile;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${colName}/${uid}`);
    }
  } else {
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    const users: UserProfile[] = usersStr ? JSON.parse(usersStr) : [];
    return users.find(u => u.uid === uid) || null;
  }
}

export async function createUserProfile(profile: UserProfile): Promise<UserProfile> {
  const isLocalUid = profile.uid.startsWith('user-') || profile.uid.startsWith('google-');
  const isUserAuthenticatedInFirebase = auth?.currentUser?.uid === profile.uid;
  if (isDbActive() && !isLocalUid && isUserAuthenticatedInFirebase) {
    const colName = 'users';
    try {
      // Deep clone to strip keys that have 'undefined' as value
      const sanitized = JSON.parse(JSON.stringify(profile));
      await setDoc(doc(db, colName, profile.uid), sanitized);
      return profile;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${colName}/${profile.uid}`);
    }
  } else {
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    const users: UserProfile[] = usersStr ? JSON.parse(usersStr) : [];
    // Prevent duplicate push
    const filtered = users.filter(u => u.uid !== profile.uid);
    const updated = [...filtered, profile];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
    return profile;
  }
}

export async function updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<UserProfile> {
  const isLocalUid = uid.startsWith('user-') || uid.startsWith('google-');
  const isUserAuthenticatedInFirebase = auth?.currentUser?.uid === uid;
  if (isDbActive() && !isLocalUid && isUserAuthenticatedInFirebase) {
    const colName = 'users';
    try {
      const ref = doc(db, colName, uid);
      // Deep clone to strip keys that have 'undefined' as value
      const sanitized = JSON.parse(JSON.stringify(updates));
      await updateDoc(ref, sanitized);
      const snapshot = await getDoc(ref);
      return snapshot.data() as UserProfile;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${colName}/${uid}`);
    }
  } else {
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    const users: UserProfile[] = usersStr ? JSON.parse(usersStr) : [];
    const updated = users.map(u => u.uid === uid ? { ...u, ...updates } : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
    const final = updated.find(u => u.uid === uid);
    if (!final) throw new Error('User profile not found');
    return final;
  }
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  if (isDbActive()) {
    const colName = 'users';
    try {
      const querySnapshot = await getDocs(collection(db, colName));
      const users: UserProfile[] = [];
      querySnapshot.forEach((doc) => {
        users.push(doc.data() as UserProfile);
      });
      return users;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    return usersStr ? JSON.parse(usersStr) : [];
  }
}

// ----------------------------------------------------
// CORE ORDERS SERVICES
// ----------------------------------------------------

export async function createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<Order> {
  const vendorIds = Array.from(new Set(orderData.items.map(item => item.vendorId)));
  const newOrder: Order = {
    ...orderData,
    vendorIds,
    id: `ord-${Math.floor(10000 + Math.random() * 90000)}`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  if (isDbActive()) {
    const colName = 'orders';
    try {
      await setDoc(doc(db, colName, newOrder.id), newOrder);
      return newOrder;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${colName}/${newOrder.id}`);
    }
  } else {
    const ordersStr = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const orders: Order[] = ordersStr ? JSON.parse(ordersStr) : [];
    const updated = [newOrder, ...orders];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    return newOrder;
  }
}

export async function fetchShopperOrders(shopperId: string): Promise<Order[]> {
  if (isDbActive()) {
    const colName = 'orders';
    try {
      const q = query(collection(db, colName), where('shopperId', '==', shopperId));
      const querySnapshot = await getDocs(q);
      const orders: Order[] = [];
      querySnapshot.forEach((doc) => {
        orders.push(doc.data() as Order);
      });
      return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const ordersStr = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const orders: Order[] = ordersStr ? JSON.parse(ordersStr) : [];
    return orders.filter(o => o.shopperId === shopperId);
  }
}

export async function fetchVendorOrders(vendorId: string): Promise<Order[]> {
  // Query orders containing this vendor's items securely
  if (isDbActive()) {
    const colName = 'orders';
    try {
      const q = query(collection(db, colName), where('vendorIds', 'array-contains', vendorId));
      const querySnapshot = await getDocs(q);
      const orders: Order[] = [];
      querySnapshot.forEach((doc) => {
        orders.push(doc.data() as Order);
      });
      return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const ordersStr = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const orders: Order[] = ordersStr ? JSON.parse(ordersStr) : [];
    return orders.filter(order => order.items.some(item => item.vendorId === vendorId));
  }
}

export async function fetchAdminOrders(): Promise<Order[]> {
  if (isDbActive()) {
    const colName = 'orders';
    try {
      const querySnapshot = await getDocs(collection(db, colName));
      const orders: Order[] = [];
      querySnapshot.forEach((doc) => {
        orders.push(doc.data() as Order);
      });
      return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const ordersStr = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return ordersStr ? JSON.parse(ordersStr) : [];
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
  if (isDbActive()) {
    const colName = 'orders';
    try {
      const ref = doc(db, colName, orderId);
      await updateDoc(ref, { status });
      const snapshot = await getDoc(ref);
      return snapshot.data() as Order;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${colName}/${orderId}`);
    }
  } else {
    const ordersStr = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const orders: Order[] = ordersStr ? JSON.parse(ordersStr) : [];
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    const final = updated.find(o => o.id === orderId);
    if (!final) throw new Error('Order not found');
    return final;
  }
}

// ----------------------------------------------------
// STORE REVIEWS APIS
// ----------------------------------------------------

export async function fetchAllReviews(): Promise<StoreReview[]> {
  if (isDbActive()) {
    const colName = 'reviews';
    try {
      const querySnapshot = await getDocs(collection(db, colName));
      const items: StoreReview[] = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as StoreReview);
      });
      return items;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, colName);
    }
  } else {
    const local = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    return local ? JSON.parse(local) : [];
  }
}

export async function addStoreReview(reviewData: Omit<StoreReview, 'id' | 'createdAt'>): Promise<StoreReview> {
  const newReview: StoreReview = {
    ...reviewData,
    id: `rev-${Date.now()}`,
    createdAt: new Date().toISOString()
  };

  if (isDbActive()) {
    const colName = 'reviews';
    try {
      await setDoc(doc(db, colName, newReview.id), newReview);
      
      // Update vendor aggregation (optional if we calculate live, but good for performance)
      const allReviews = await fetchAllReviews();
      const vendorReviews = allReviews.filter(r => r.vendorId === newReview.vendorId);
      const avg = vendorReviews.reduce((a, b) => a + b.rating, 0) / vendorReviews.length;
      
      const vendorRef = doc(db, 'users', newReview.vendorId);
      await updateDoc(vendorRef, {
        storeRating: avg,
        storeReviewsCount: vendorReviews.length
      });
      
      return newReview;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${colName}/${newReview.id}`);
    }
  } else {
    const reviews = await fetchAllReviews();
    const updatedReviews = [newReview, ...reviews];
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updatedReviews));
    
    // Update vendor in local USERS
    const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
    const users: UserProfile[] = usersStr ? JSON.parse(usersStr) : [];
    const vendorReviews = updatedReviews.filter(r => r.vendorId === newReview.vendorId);
    const avg = vendorReviews.reduce((a, b) => a + b.rating, 0) / vendorReviews.length;
    
    const updatedUsers = users.map(u => u.uid === newReview.vendorId ? {
      ...u,
      storeRating: avg,
      storeReviewsCount: vendorReviews.length
    } : u);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
    
    return newReview;
  }
}

// ----------------------------------------------------
// ACTIVE USER SESSION STATE PROVIDERS
// ----------------------------------------------------

export function getLocalSessionUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
}

export function setLocalSessionUser(user: UserProfile | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}
