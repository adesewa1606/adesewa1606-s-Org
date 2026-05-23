/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Grid3X3, 
  User, 
  ShoppingCart, 
  Store, 
  ChevronRight, 
  ArrowUp,
  Award,
  BookOpen,
  HelpCircle,
  PackageCheck,
  Shield
} from 'lucide-react';

// Shared types
import { Product, UserProfile, Order, CartItem, UserRole, OrderStatus, StoreReview } from './types';

// Mock DB Initializer and State Bridges
import { 
  fetchAllProducts, 
  fetchAdminProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct, 
  getUserProfile, 
  createUserProfile, 
  updateUserProfile, 
  fetchAllUsers, 
  createOrder, 
  fetchShopperOrders, 
  fetchVendorOrders, 
  fetchAdminOrders, 
  updateOrderStatus, 
  fetchAllReviews,
  addStoreReview,
  getLocalSessionUser, 
  setLocalSessionUser, 
  initLocalStorageDB 
} from './localDB';

// Firebase core indicator
import { isFirebaseActive, auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Component layout files
import Header from './components/Header';
import HeroCarousel from './components/HeroCarousel';
import FlashSales from './components/FlashSales';
import ProductCard from './components/ProductCard';
import ProductListing from './components/ProductListing';
import ProductDetail from './components/ProductDetail';
import CartView from './components/CartView';
import VendorStorefront from './components/VendorStorefront';
import VendorDashboard from './components/VendorDashboard';
import AdminDashboard from './components/AdminDashboard';
import AuthScreen from './components/AuthScreen';
import WishlistView from './components/WishlistView';
import OrdersView from './components/OrdersView';
import QuickCart from './components/QuickCart';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';

import { ToastProvider, useToast } from './components/Toast';

export default function App() {
  return (
    <ToastProvider>
      <MainContent />
    </ToastProvider>
  );
}

function MainContent() {
  const { showToast } = useToast();
  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('jumia_dark_mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('jumia_dark_mode', isDarkMode.toString());
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Navigation & Screen Tabs state
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isPageLoading, setIsPageLoading] = useState(false);

  // Trigger page loader on tab change
  useEffect(() => {
    setIsPageLoading(true);
    const timer = setTimeout(() => setIsPageLoading(false), 600);
    return () => clearTimeout(timer);
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Selected Sub-Views parameters
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<{ id: string; name: string } | null>(null);

  // Core Data models
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Shopping Cart basket state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showMobileBottomNav, setShowMobileBottomNav] = useState(true);

  // Wishlist state persisted in LocalStorage
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('jumia_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Sync Wishlist to local storage
  useEffect(() => {
    localStorage.setItem('jumia_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const handleToggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      } else {
        return [...prev, product.id];
      }
    });
  };

  const handleClearWishlist = () => {
    setWishlist([]);
  };

  const handleAddAllWishlistedToCart = () => {
    const wishlistedItems = products.filter(p => wishlist.includes(p.id) && p.isApproved);
    if (wishlistedItems.length === 0) return;
    wishlistedItems.forEach(item => {
      handleAddToCart(item, 1);
    });
    showToast(`Added all ${wishlistedItems.length} wishlisted items with verified approval status into your shopping Cart!`, 'success');
  };

  // Initialize catalogs & users on mount
  useEffect(() => {
    initLocalStorageDB();
    loadCatalogData();
  }, []);

  // Firebase auth state synchronizer
  useEffect(() => {
    if (isFirebaseActive && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        try {
          if (fbUser) {
            // Fetch users profile from Firestore using helpers
            const profile = await getUserProfile(fbUser.uid);
            if (profile) {
              setCurrentUser(profile);
              setLocalSessionUser(profile);
            } else {
              // Self-generate a profile if blank in Firestore
              const newProfile: UserProfile = {
                uid: fbUser.uid,
                name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Member User',
                email: fbUser.email || '',
                role: 'shopper', // Default shopper level
                createdAt: new Date().toISOString()
              };
              await createUserProfile(newProfile);
              setCurrentUser(newProfile);
              setLocalSessionUser(newProfile);
            }
          } else {
            // Explicitly clear session on Firebase signout
            setCurrentUser(null);
            setLocalSessionUser(null);
          }
        } catch (syncErr) {
          console.error("Auth sync error handled gracefully:", syncErr);
        }
      });
      return () => unsubscribe();
    } else {
      // Offline mode loads Local Storage active shopper session
      const persistentSandbox = getLocalSessionUser();
      setCurrentUser(persistentSandbox);
    }
  }, []);

  // Reload lists when tabs/states mutate
  useEffect(() => {
    loadCatalogData();
  }, [currentUser, activeTab]);

  const loadCatalogData = async () => {
    try {
      const prodList = currentUser?.role === 'admin' 
        ? await fetchAdminProducts() 
        : await fetchAllProducts();
      setProducts(prodList || []);

      let allUsersList: UserProfile[] = [];
      // To secure Firestore and avoid permissions error, only query users list for admins
      if (currentUser?.role === 'admin') {
        allUsersList = await fetchAllUsers();
      } else if (!isFirebaseActive) {
        allUsersList = await fetchAllUsers();
      }
      setUsers(allUsersList || []);

      let ordersList: Order[] = [];
      if (currentUser) {
        if (currentUser.role === 'admin') {
          ordersList = await fetchAdminOrders();
        } else if (currentUser.role === 'vendor') {
          ordersList = await fetchVendorOrders(currentUser.uid);
        } else {
          ordersList = await fetchShopperOrders(currentUser.uid);
        }
      } else {
        if (!isFirebaseActive) {
          ordersList = await fetchAdminOrders(); // general Sandbox overview in offline mode
        }
      }
      setOrders(ordersList || []);

      const revList = await fetchAllReviews();
      setReviews(revList || []);
    } catch (err) {
      console.error('Error fetching catalog assets:', err);
    }
  };

  // Auth Operations
  const handleLogout = () => {
    if (isFirebaseActive && auth) {
      auth.signOut();
    }
    setCurrentUser(null);
    setLocalSessionUser(null);
    setCart([]);
    setActiveTab('home');
    showToast('Logged out securely! Returned to Guest status.', 'info');
  };

  const handleRegisterCustom = async (name: string, email: string, role: UserRole, storeName?: string, customUid?: string, customPassword?: string) => {
    const freshProfile: UserProfile = {
      uid: customUid || `user-${Date.now()}`,
      name,
      email,
      role,
      password: customPassword || 'password123',
      phone: '08123456789',
      address: 'Lagos Main Drive',
      storeName: role === 'vendor' ? storeName : undefined,
      storeDescription: role === 'vendor' ? `Corporate storefront boutique: ${storeName}` : undefined,
      createdAt: new Date().toISOString()
    };
    await createUserProfile(freshProfile);
    return freshProfile;
  };

  const handleLoginSuccess = (profile: UserProfile) => {
    setCurrentUser(profile);
    setLocalSessionUser(profile);
    setActiveTab('home');
  };

  // Cart operations
  const handleAddToCart = (product: Product, quantity: number) => {
    if (currentUser?.role === 'vendor' || currentUser?.role === 'admin') {
      showToast('Sellers and Administrators are not permitted to purchase items.', 'warning');
      return;
    }

    let isNew = false;
    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      }
      isNew = true;
      return [...prev, { product, quantity }];
    });

    if (isNew) {
      showToast(`Successfully added ${product.title} to your cart basket!`, 'success', {
        productImage: product.image,
        productTitle: product.title
      });
    } else {
      showToast(`Updated quantity for ${product.title} in your cart!`, 'success', {
        productImage: product.image,
        productTitle: product.title
      });
    }
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    setCart((prev) => 
      prev.map((it) => (it.product.id === productId ? { ...it, quantity } : it))
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((it) => it.product.id !== productId));
  };

  // Catalog modification bridges
  const handleAddNewProductVendor = async (payload: Omit<Product, 'id' | 'createdAt'>) => {
    const added = await addProduct(payload);
    await loadCatalogData();
    return added;
  };

  const handleEditProductVendor = async (id: string, updates: Partial<Product>) => {
    const updated = await updateProduct(id, updates);
    await loadCatalogData();
    return updated;
  };

  const handleDeleteProductVendor = async (id: string) => {
    const deleted = await deleteProduct(id);
    await loadCatalogData();
    return deleted;
  };

  // Admin moderation bridge
  const handleApproveProductAdmin = async (id: string, isApproved: boolean) => {
    const updated = await updateProduct(id, { isApproved });
    await loadCatalogData();
    return updated;
  };

  // Orders creation and delivery bridge
  const handlePlaceOrderCheckout = async (shippingAddress: any, paymentMethod: any) => {
    if (!currentUser) throw new Error('Customer profile missing.');

    const orderPayload = {
      shopperId: currentUser.uid,
      shopperName: currentUser.name,
      shopperEmail: currentUser.email,
      items: cart.map(it => ({
        productId: it.product.id,
        title: it.product.title,
        image: it.product.image,
        price: it.product.price,
        originalPrice: it.product.originalPrice,
        quantity: it.quantity,
        vendorId: it.product.vendorId
      })),
      totalAmount: cart.reduce((total, it) => total + it.product.price * it.quantity, 0) + (cart.reduce((total, it) => total + it.product.price * it.quantity, 0) > 15000 ? 0 : 2500),
      paymentMethod,
      shippingAddress,
    };

    const order = await createOrder(orderPayload);
    
    // Clear shopping cart
    setCart([]);
    await loadCatalogData();
    return order;
  };

  const handleUpdateOrderStatusStateObj = async (orderId: string, status: OrderStatus) => {
    const updated = await updateOrderStatus(orderId, status);
    await loadCatalogData();
    return updated;
  };

  const handleSubmitStoreReview = async (rating: number, comment: string) => {
    if (!currentUser || !selectedVendor) return;
    
    await addStoreReview({
      vendorId: selectedVendor.id,
      shopperId: currentUser.uid,
      shopperName: currentUser.name,
      rating,
      comment
    });
    
    await loadCatalogData();
    showToast('Store review submitted! Thank you for your feedback.', 'success');
  };

  const handleReorder = (order: Order) => {
    let addCount = 0;
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        handleAddToCart(product, item.quantity);
        addCount++;
      }
    });
    
    if (addCount > 0) {
      showToast(`${addCount} items from previous order added to cart`, 'success');
      setActiveTab('cart');
    } else {
      showToast('Items from this order are no longer available in the catalog.', 'error');
    }
  };

  // Product Selection drill downs
  const handleProductCardClick = (product: Product) => {
    setSelectedProduct(product);
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewVendorBoutique = (vendorId: string, storeName: string) => {
    setSelectedVendor({ id: vendorId, name: storeName });
    setActiveTab('vendor_store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-[#f4f7fa] text-[#1a1a21]'} flex flex-col justify-between font-sans selection:bg-orange-100 selection:text-orange-900`}>
      {/* Full Page Transition Loader Overlay */}
      <AnimatePresence>
        {isPageLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-white/80 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="h-12 w-12 border-4 border-orange-100 border-t-[#f68b1e] rounded-full animate-spin" />
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-black text-[#f68b1e] uppercase tracking-[0.2em] animate-pulse">
                  Jumia Market
                </span>
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                  Loading Assets...
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Sticky Main Bar Navigation Header */}
      <Header
        isDarkMode={isDarkMode}
        toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        currentUser={currentUser}
        onLogout={handleLogout}
        cart={cart}
        onOpenCart={() => {
          if (!currentUser) return;
          setActiveTab('cart');
        }}
        onSearch={(query) => {
          if (!currentUser) return;
          setSearchQuery(query);
          if (activeTab !== 'shop') setActiveTab('shop');
        }}
        searchQuery={searchQuery}
        activeTab={currentUser ? activeTab : 'login'}
        setActiveTab={(tab) => {
          if (!currentUser) return;
          setActiveTab(tab);
          if (tab === 'home' || tab === 'shop') {
            setSelectedProduct(null);
            setSelectedVendor(null);
          }
        }}
        onOpenOrders={() => {
          if (!currentUser) return;
          if (currentUser?.role === 'vendor') setActiveTab('vendor_dashboard');
          else if (currentUser?.role === 'admin') setActiveTab('admin_dashboard');
          else setActiveTab('orders');
        }}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => {
          if (!currentUser) return;
          setActiveTab('wishlist');
          setSelectedProduct(null);
          setSelectedVendor(null);
        }}
      />

      {/* Primary Page Canvas */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 pb-24 relative overflow-hidden">
        {/* Subtle decorative background elements for professionalism */}
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-br from-orange-500/5 to-transparent pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-gradient-to-tr from-orange-500/5 to-transparent pointer-events-none -z-10" />
        
        {!currentUser ? (
          /* VIEW 5: SECURITY USER ACCESS SIGN-IN SCREEN (forced before access to website) */
          <AuthScreen
            onLoginSuccess={handleLoginSuccess}
            users={users}
            onRegisterCustom={handleRegisterCustom}
          />
        ) : (
          <>
            {/* VIEW 1: HOMEPAGE (Jumia Inspired Hub) */}
            {activeTab === 'home' && (
              <div className="space-y-8">
                <HeroCarousel
                  activeCategory="All"
                  onSelectCategory={(cat) => {
                    if (cat === 'All') {
                      setSearchQuery('');
                    }
                    setActiveTab('shop');
                  }}
                />

                {/* Flash Sales with countdown */}
                <FlashSales
                  products={products}
                  onProductClick={handleProductCardClick}
                  onAddToCart={handleAddToCart}
                />

                {/* General Highlights Best Selling Row */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end border-b pb-2">
                    <div>
                      <span className="text-[10px] text-gray-400 font-extrabold tracking-widest block uppercase">
                        Trusted Quality Stores
                      </span>
                      <h2 className="text-lg font-black text-gray-900 uppercase">
                        Best Sellers & Top Pick Items
                      </h2>
                    </div>
                    <button
                      onClick={() => setActiveTab('shop')}
                      className="text-xs font-bold text-[#f68b1e] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Explore All Deals <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Feed Grid cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    {products
                      .filter(p => p.isApproved && p.rating >= 4.5)
                      .slice(0, 8)
                      .map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          onProductClick={handleProductCardClick}
                          onAddToCart={handleAddToCart}
                          isWishlisted={wishlist.includes(p.id)}
                          onToggleWishlist={handleToggleWishlist}
                        />
                      ))}
                  </div>
                </div>

                {/* Lower Banner Accent */}
                <div className="bg-gradient-to-r from-[#f68b1e] to-[#e61601] rounded-md p-5 sm:p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="text-xs font-black uppercase tracking-wide bg-white/20 px-2 py-0.5 rounded">
                      Logistics update
                    </span>
                    <h3 className="text-lg font-black tracking-tight">Express Pay-On-Delivery Network</h3>
                    <p className="text-[11px] text-orange-50/95 max-w-md font-medium leading-normal">
                      Shop safely. We support Cash on Delivery, POS terminals, and instant corporate Bank Transfers across thirty-two states.
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('shop')}
                    className="px-4 py-2 bg-white text-[#f68b1e] hover:bg-orange-50 rounded font-bold text-xs shadow transition-transform active:scale-95 cursor-pointer"
                  >
                    Shop Safely Now
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 2: PRODUCT LISTING CATALOG WITH DUAL-PANE DESKTOP OPTIMIZATION */}
            {activeTab === 'shop' && (
              <div className="flex flex-col lg:flex-row gap-6 items-start">
                <div className="flex-1 w-full">
                  <ProductListing
                    products={products}
                    activeCategory="All"
                    onSelectCategory={() => {}}
                    searchQuery={searchQuery}
                    onProductClick={handleProductCardClick}
                    onAddToCart={handleAddToCart}
                    wishlist={wishlist}
                    onToggleWishlist={handleToggleWishlist}
                  />
                </div>
                
                {/* Desktop Sidebar: Quick Cart Integration */}
                <div className="hidden lg:block w-[320px] shrink-0 sticky top-28">
                  <QuickCart 
                    cart={cart}
                    onUpdateQty={handleUpdateCartQty}
                    onRemoveItem={handleRemoveFromCart}
                    onViewFullCart={() => setActiveTab('cart')}
                    onCheckout={() => {
                      if (cart.length > 0) setActiveTab('cart');
                    }}
                  />
                </div>
              </div>
            )}

            {/* VIEW 3: PRODUCT DETAIL OVERVIEW */}
            {activeTab === 'detail' && selectedProduct && (
              <ProductDetail
                product={selectedProduct}
                onBack={() => setActiveTab('home')}
                onAddToCart={handleAddToCart}
                onViewStore={handleViewVendorBoutique}
              />
            )}

            {/* VIEW 4: VENDOR STOREFRONT BOUTIQUE */}
            {activeTab === 'vendor_store' && selectedVendor && (
              <VendorStorefront
                vendorId={selectedVendor.id}
                vendorName={selectedVendor.name}
                products={products}
                onBack={() => setActiveTab('home')}
                onProductClick={handleProductCardClick}
                onAddToCart={handleAddToCart}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                currentUser={currentUser}
                reviews={reviews}
                onSubmitReview={handleSubmitStoreReview}
              />
            )}

            {/* VIEW 5: SECURITY USER ACCESS SIGN-IN SCREEN */}
            {activeTab === 'login' && (
              <AuthScreen
                onLoginSuccess={handleLoginSuccess}
                users={users}
                onRegisterCustom={handleRegisterCustom}
              />
            )}

            {/* VIEW 6: SHOPPING BASKET CART VIEW */}
            {activeTab === 'cart' && (
              <CartView
                cart={cart}
                onUpdateQty={handleUpdateCartQty}
                onRemoveItem={handleRemoveFromCart}
                onPlaceOrder={handlePlaceOrderCheckout}
                onClose={() => setActiveTab('home')}
                shopperName={currentUser?.name || ''}
                shopperPhone={currentUser?.phone || ''}
                shopperAddress={currentUser?.address || ''}
              />
            )}

            {/* VIEW 7: SELLER MANAGEMENT VENDOR CONTROL DASHBOARD */}
            {activeTab === 'vendor_dashboard' && currentUser?.role === 'vendor' && (
              <VendorDashboard
                user={currentUser}
                vendorId={currentUser.uid}
                storeName={currentUser.storeName || 'Custom Seller Store'}
                products={products}
                orders={orders}
                onAddProduct={handleAddNewProductVendor}
                onEditProduct={handleEditProductVendor}
                onDeleteProduct={handleDeleteProductVendor}
                onUpdateOrderStatus={handleUpdateOrderStatusStateObj}
                onUpdateProfile={(updates) => updateUserProfile(currentUser.uid, updates)}
              />
            )}

            {/* VIEW 8: EXECUTIVE MANAGEMENT ADMIN DASHBOARD */}
            {activeTab === 'admin_dashboard' && currentUser?.role === 'admin' && (
              <AdminDashboard
                products={products}
                orders={orders}
                users={users}
                onApproveProduct={handleApproveProductAdmin}
                onDeleteProduct={handleDeleteProductVendor}
                onUpdateOrderStatus={handleUpdateOrderStatusStateObj}
              />
            )}

            {/* VIEW 9: PERSONAL SAVED WISHLIST GRID */}
            {activeTab === 'wishlist' && (
              <WishlistView
                wishlistIds={wishlist}
                products={products}
                onBack={() => setActiveTab('home')}
                onProductClick={handleProductCardClick}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onClearWishlist={handleClearWishlist}
                onAddAllToCart={handleAddAllWishlistedToCart}
              />
            )}

            {/* VIEW 10: SHOPPER PURCHASE HISTORY & TRACKING */}
            {activeTab === 'orders' && currentUser?.role === 'shopper' && (
              <OrdersView 
                orders={orders.filter(o => o.shopperId === currentUser.uid)}
                onBack={() => setActiveTab('home')}
                onReorder={handleReorder}
              />
            )}
          </>
        )}
      </main>

      {/* Refined multi-column Footer page component */}
      <Footer />
      <BackToTop />

      {/* Fixed Responsive Mobile Bottom Navigation Menu */}
      {showMobileBottomNav && currentUser && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-150 py-2.5 flex justify-around items-center text-[10px] font-black uppercase text-gray-500 z-40 shadow-xl">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'home' ? 'text-[#f68b1e]' : 'hover:text-gray-800'}`}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </button>
          <button 
            onClick={() => setActiveTab('shop')}
            className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'shop' ? 'text-[#f68b1e]' : 'hover:text-gray-800'}`}
          >
            <Grid3X3 className="h-5 w-5" />
            <span>Catalog</span>
          </button>
          
          {currentUser?.role === 'vendor' && (
            <button 
              onClick={() => setActiveTab('vendor_dashboard')}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'vendor_dashboard' ? 'text-[#f68b1e]' : 'hover:text-gray-800'}`}
            >
              <Store className="h-5 w-5" />
              <span>Dashboard</span>
            </button>
          )}

          {currentUser?.role === 'admin' && (
            <button 
              onClick={() => setActiveTab('admin_dashboard')}
              className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${activeTab === 'admin_dashboard' ? 'text-[#f68b1e]' : 'hover:text-gray-800'}`}
            >
              <Shield className="h-5 w-5" />
              <span>Admin</span>
            </button>
          )}

          {currentUser?.role !== 'vendor' && currentUser?.role !== 'admin' && (
            <button 
              onClick={() => setActiveTab('cart')}
              className={`flex flex-col items-center gap-1 relative cursor-pointer transition-colors ${activeTab === 'cart' ? 'text-[#f68b1e]' : 'hover:text-gray-800'}`}
            >
              <ShoppingCart className="h-5 w-5" />
              <span>Cart</span>
              {cart.length > 0 && (
                <span className="absolute top-0 right-1.5 bg-[#f68b1e] text-white rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
