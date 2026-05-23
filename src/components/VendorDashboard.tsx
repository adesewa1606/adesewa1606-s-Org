/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Store, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  ShoppingBag, 
  Package, 
  DollarSign, 
  LayoutDashboard,
  Sparkles,
  Upload,
  Link as LinkIcon,
  ShieldCheck,
  CreditCard,
  Target,
  Settings,
  HelpCircle,
  X
} from 'lucide-react';
import { Product, Order, OrderStatus, UserProfile } from '../types';
import { useToast } from './Toast';
import { motion, AnimatePresence } from 'motion/react';

interface VendorDashboardProps {
  user: UserProfile;
  vendorId: string;
  storeName: string;
  products: Product[];
  orders: Order[];
  onAddProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<Product>;
  onEditProduct: (id: string, updates: Partial<Product>) => Promise<Product>;
  onDeleteProduct: (id: string) => Promise<boolean>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<Order>;
  onUpdateProfile: (updates: Partial<UserProfile>) => Promise<UserProfile>;
}

export default function VendorDashboard({
  user,
  vendorId,
  storeName,
  products,
  orders,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateProfile,
}: VendorDashboardProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'settings'>('overview');
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [isProcessingOnboarding, setIsProcessingOnboarding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleCompleteOnboarding = async () => {
    setIsProcessingOnboarding(true);
    try {
      await onUpdateProfile({ hasCompletedOnboarding: true });
      showToast('Merchant account activated! Welcome to the Official Vendor Interface.', 'success');
    } catch (err) {
      showToast('Account activation failed. Please try again.', 'error');
    } finally {
      setIsProcessingOnboarding(false);
    }
  };

  if (!user.hasCompletedOnboarding) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden">
          {/* Progress Header */}
          <div className="bg-slate-900 p-8 text-white">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-orange-500 p-2 rounded-xl">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black uppercase tracking-tight font-display">Merchant Entry Verification</h1>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Step {onboardingStep} of 3</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {[1, 2, 3].map((s) => (
                <div 
                  key={s} 
                  className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                    s <= onboardingStep ? 'bg-[#f68b1e]' : 'bg-slate-800'
                  }`} 
                />
              ))}
            </div>
          </div>

          <div className="p-10 space-y-8">
            <AnimatePresence mode="wait">
              {onboardingStep === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black text-slate-900">Official Store Verification</h2>
                    <p className="text-gray-500 font-medium text-sm">Please provide your business coordinates to satisfy our compliance protocols.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Business Type</label>
                      <select className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-orange-100 outline-none">
                        <option>Registered Corporate</option>
                        <option>Individual Entrepreneur</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Primary Category</label>
                      <select className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-orange-100 outline-none">
                        <option>Electronics & Phones</option>
                        <option>Fashion & Apparel</option>
                        <option>Home Appliances</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-start gap-4">
                    <AlertCircle className="h-5 w-5 text-[#f68b1e] shrink-0" />
                    <p className="text-xs text-orange-850 font-bold leading-relaxed">
                      Jumia Marketplace requires 100% genuine products only. Counterfeit listings will result in permanent account suspension and asset liquidation.
                    </p>
                  </div>

                  <button 
                    onClick={() => setOnboardingStep(2)}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg cursor-pointer"
                  >
                    Continue to Payment
                  </button>
                </motion.div>
              )}

              {onboardingStep === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2 text-center">
                    <div className="h-16 w-16 bg-orange-100 text-[#f68b1e] rounded-full flex items-center justify-center mx-auto mb-4">
                      <CreditCard className="h-8 w-8" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900">Activation Security Deposit</h2>
                    <p className="text-gray-500 font-medium text-sm max-w-xs mx-auto">
                      A refundable one-time deposit of <span className="text-[#f68b1e] font-black">₦15,000</span> is required to activate your multi-vendor liquidity pool.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="p-4 border-2 border-[#f68b1e] bg-orange-50/50 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-white p-2 rounded-lg shadow-sm">
                          <Target className="h-5 w-5 text-[#f68b1e]" />
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-tight">Direct Card Checkout</p>
                          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Instant Activation</p>
                        </div>
                      </div>
                      <CheckCircle className="h-5 w-5 text-[#f68b1e]" />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => setOnboardingStep(1)}
                      className="flex-1 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-100 transition-all cursor-pointer"
                    >
                      Back
                    </button>
                    <button 
                      onClick={() => setOnboardingStep(3)}
                      className="flex-[2] py-4 bg-[#f68b1e] text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg cursor-pointer"
                    >
                      Pay Securely Now
                    </button>
                  </div>
                </motion.div>
              )}

              {onboardingStep === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 text-center"
                >
                  <div className="h-20 w-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <CheckCircle className="h-10 w-10" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black text-slate-900">Verification Submitted!</h2>
                    <p className="text-gray-500 font-medium text-sm max-w-sm mx-auto">
                      Our moderation team is now reviewing your business credentials. This typically takes 2-4 business minutes.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-3xl space-y-4 text-left">
                    <div className="flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <span>Verification Progress</span>
                      <span className="text-green-500">95% Complete</span>
                    </div>
                    <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 w-[95%] animate-pulse" />
                    </div>
                  </div>

                  <button 
                    onClick={handleCompleteOnboarding}
                    disabled={isProcessingOnboarding}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50 cursor-pointer"
                  >
                    {isProcessingOnboarding ? 'Activating Profile...' : 'Enter Dashboard Interface'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  // Form Fields State
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discount, setDiscount] = useState('0');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');

  // Isolate vendor metrics
  const vendorProducts = products.filter(p => p.vendorId === vendorId);
  const vendorOrders = orders.filter(o => o.items.some(item => item.vendorId === vendorId));

  // Visual real-time notification for NEW pending orders
  const seenOrderIdsRef = useRef<Set<string>>(new Set(orders.map(o => o.id)));
  useEffect(() => {
    const newPendingOrders = vendorOrders.filter(o => 
      o.status === 'pending' && !seenOrderIdsRef.current.has(o.id)
    );
    newPendingOrders.forEach(order => {
      showToast(`Marketplace: New order #${order.id.slice(0, 8)} received from ${order.shopperName}`, 'success');
      seenOrderIdsRef.current.add(order.id);
    });
    // Sync ref
    orders.forEach(o => seenOrderIdsRef.current.add(o.id));
  }, [orders, vendorOrders, showToast]);

  // Compute stats
  const totalRevenue = vendorOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((total, order) => {
      const vendorItemsTotal = order.items
        .filter(item => item.vendorId === vendorId)
        .reduce((sum, item) => sum + item.price * item.quantity, 0);
      return total + vendorItemsTotal;
    }, 0);

  const unitsSold = vendorOrders
    .filter(o => o.status !== 'cancelled')
    .reduce((total, order) => {
      const count = order.items
        .filter(item => item.vendorId === vendorId)
        .reduce((sum, item) => sum + item.quantity, 0);
      return total + count;
    }, 0);

  const lowStockProducts = vendorProducts.filter(p => p.stock < 5);

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  const handleCreateOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !category || !stock || !brand) {
      showToast('Mandatory fields are missing.', 'warning');
      return;
    }

    const priceNum = parseFloat(price);
    const origPriceNum = originalPrice ? parseFloat(originalPrice) : priceNum;
    const discountNum = parseInt(discount) || 0;
    const stockNum = parseInt(stock) || 10;
    // Default high-quality fallback image depending on category to look awesome
    const defaultImages: Record<string, string> = {
      'Groceries': 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
      'Phones': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80',
      'Laptops': 'https://images.unsplash.com/photo-1496181130204-755241544e35?auto=format&fit=crop&w=400&q=80',
      'Fashion': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80'
    };
    const imageUrl = image || defaultImages[category] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';

    const payload = {
      title,
      description: description || `Original premium high-quality certified ${brand} ${category} item listed in retail boutique.`,
      price: priceNum,
      originalPrice: origPriceNum,
      discount: discountNum,
      category,
      image: imageUrl,
      rating: 4.5,
      reviewsCount: 1,
      vendorId,
      vendorName: storeName,
      stock: stockNum,
      brand,
      isApproved: false // Requires admin moderation
    };

    try {
      if (editingProduct) {
        await onEditProduct(editingProduct.id, payload);
        showToast('Product modified successfully! Sending coordinates to admins for moderation.', 'success');
      } else {
        await onAddProduct(payload);
        showToast('New product submitted successfully! Pending admin approval before publishing.', 'success');
      }
      resetForm();
    } catch (err) {
      console.error(err);
      showToast('Failure saving products.', 'error');
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingProduct(p);
    setTitle(p.title);
    setBrand(p.brand);
    setCategory(p.category);
    setPrice(String(p.price));
    setOriginalPrice(String(p.originalPrice));
    setDiscount(String(p.discount));
    setStock(String(p.stock));
    setImage(p.image);
    setDescription(p.description);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setTitle('');
    setBrand('');
    setCategory('Groceries');
    setPrice('');
    setOriginalPrice('');
    setDiscount('0');
    setStock('');
    setImage('');
    setDescription('');
    setEditingProduct(null);
    setShowAddForm(false);
  };

  const handleDeleteProductClick = async (id: string) => {
    if (confirm('Are you absolutely sure you want to delete this listing from catalog?')) {
      await onDeleteProduct(id);
    }
  };

  const handleUpdateStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await onUpdateOrderStatus(orderId, nextStatus);
      showToast(`Order tracker state shifted to: ${nextStatus}`, 'success');
    } catch (err) {
      showToast('Error updating order track.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 transition-colors duration-300">
      {/* Dashboard Side navigation */}
      <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] h-fit space-y-6">
        <div className="flex items-center gap-3 px-1 pb-5 border-b border-gray-100 dark:border-slate-800">
          <div className="bg-orange-50 dark:bg-orange-500/10 p-2.5 rounded-xl">
            <Store className="h-6 w-6 text-[#f68b1e]" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[13px] font-black text-gray-900 dark:text-gray-100 truncate leading-tight uppercase tracking-tight">{storeName}</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest">Verified Vendor</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-3 mb-2">Management Suite</h3>
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer group ${
                  activeTab === 'overview' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className={`h-4 w-4 ${activeTab === 'overview' ? 'text-[#f68b1e]' : 'text-gray-400 dark:text-gray-500'}`} /> 
                <span className="flex-1 text-left">Analytics Hub</span>
                {activeTab === 'overview' && <div className="h-1 w-1 rounded-full bg-[#f68b1e]" />}
              </button>
              <button
                onClick={() => setActiveTab('products')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer group ${
                  activeTab === 'products' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                }`}
              >
                <Package className={`h-4 w-4 ${activeTab === 'products' ? 'text-[#f68b1e]' : 'text-gray-400 dark:text-gray-500'}`} /> 
                <span className="flex-1 text-left">Stock Catalog</span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === 'products' ? 'bg-slate-800 dark:bg-slate-200 text-orange-400 dark:text-orange-600' : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500'}`}>
                  {vendorProducts.length}
                </span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer group ${
                  activeTab === 'orders' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                }`}
              >
                <ShoppingBag className={`h-4 w-4 ${activeTab === 'orders' ? 'text-[#f68b1e]' : 'text-gray-400 dark:text-gray-500'}`} /> 
                <span className="flex-1 text-left">Order Center</span>
                {vendorOrders.length > 0 && (
                  <span className="h-2 w-2 rounded-full bg-[#f68b1e] animate-ping" />
                )}
              </button>
            </nav>
          </div>

          <div className="space-y-1 pt-2 border-t border-gray-50 dark:border-slate-800">
            <h3 className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-3 mb-2">Configurations</h3>
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === 'settings' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                }`}
              >
                <Settings className="h-4 w-4" /> Store Settings
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer">
                <HelpCircle className="h-4 w-4" /> Vendor Support
              </button>
            </nav>
          </div>

          {/* Low performance indicator for visual polish */}
          <div className="bg-gray-900 rounded-2xl p-4 space-y-3 shadow-inner">
            <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <span>Goal Progress</span>
              <span className="text-[#f68b1e]">₦1M Target</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-[#f68b1e]" 
                 style={{ width: `${Math.min(100, (totalRevenue / 1000000) * 100)}%` }} 
               />
            </div>
            <p className="text-[9px] text-slate-500 font-bold leading-tight">
              Maintain 99% dispatch rate to qualify for Jumia Express Premium labels.
            </p>
          </div>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TAB 4: SETTINGS placeholder */}
        {activeTab === 'settings' && (
           <div className="bg-white rounded-2xl border border-gray-150 p-12 text-center shadow-sm space-y-6 animate-in fade-in zoom-in-95 duration-300">
             <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-400 border border-dashed border-slate-300">
               <Settings className="h-10 w-10" />
             </div>
             <div className="space-y-2">
               <h2 className="text-xl font-black text-slate-900">Store Profile Configurations</h2>
               <p className="text-sm text-gray-500 max-w-sm mx-auto font-medium">Update your payout details, corporate store logo, and logistics operational hours from this panel.</p>
             </div>
             <button className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl uppercase tracking-widest shadow-lg transition-transform active:scale-95 cursor-pointer">
               Update Business Profile
             </button>
           </div>
        )}
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">Boutique Sales Analytics</h1>
              <span className="text-xs font-bold text-gray-400">Current Local Time: 2026</span>
            </div>

            {/* Business KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-orange-100 dark:bg-orange-500/10 text-[#f68b1e] rounded-xl shrink-0">
                  <DollarSign className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[11px] text-gray-400 font-bold uppercase">Store Earnings</span>
                  <span className="text-xl font-black text-gray-900 dark:text-gray-100">{formatNaira(totalRevenue)}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-green-100 dark:bg-green-500/10 text-green-600 rounded-xl shrink-0">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[11px] text-gray-400 font-bold uppercase">Units Dispatched</span>
                  <span className="text-xl font-black text-gray-900 dark:text-gray-100">{unitsSold} Items</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-500/10 text-blue-600 rounded-xl shrink-0">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[11px] text-gray-400 font-bold uppercase">Catalog Size</span>
                  <span className="text-xl font-black text-gray-900 dark:text-gray-100">{vendorProducts.length} Listings</span>
                </div>
              </div>
            </div>

            {/* Low Stock Alert Section */}
            {lowStockProducts.length > 0 && (
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 rounded-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
                <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                  <AlertCircle className="h-5 w-5" />
                  <h3 className="font-extrabold text-sm uppercase tracking-tight">Critical Inventory Shortage Alert</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lowStockProducts.map(product => (
                    <div key={product.id} className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-red-200 dark:border-red-900/30 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-gray-50 dark:bg-slate-800 rounded-lg p-1 flex items-center justify-center border border-gray-100 dark:border-slate-800">
                          <img src={product.image} className="max-h-full max-w-full object-contain" alt="" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-gray-900 dark:text-gray-100 truncate max-w-[120px] sm:max-w-[200px]">{product.title}</p>
                          <p className="text-[10px] text-red-600 font-bold uppercase tracking-tight">{product.stock} Units Remaining</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveTab('products');
                          startEditProduct(product);
                        }}
                        className="px-3 py-1.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[9px] font-black uppercase tracking-widest rounded-lg hover:opacity-90 transition-all cursor-pointer whitespace-nowrap active:scale-95"
                      >
                        Replenish
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom SVG Earnings Graph */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm">
              <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#f68b1e]" /> Monthly Revenue Scaling Chart
              </h3>

              <div className="relative h-48 w-full mt-2">
                {/* SVG Graph Layout */}
                <svg className="h-full w-full" viewBox="0 0 500 150">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f68b1e" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#f68b1e" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="10" y1="120" x2="495" y2="120" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" className="text-gray-400" />
                  <line x1="10" y1="80" x2="495" y2="80" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1" className="text-gray-400" />
                  <line x1="10" y1="40" x2="495" y2="40" stroke="currentColor" strokeOpacity="0.05" strokeWidth="1" className="text-gray-400" />

                  {/* Shaded Area */}
                  <path
                    d="M 10 120 L 10 110 L 120 90 L 230 45 L 340 50 L 450 25 L 450 120 Z"
                    fill="url(#chartGrad)"
                  />

                  {/* Line Draw */}
                  <path
                    d="M 10 110 L 120 90 L 230 45 L 340 50 L 450 25"
                    fill="none"
                    stroke="#f68b1e"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Circular Points */}
                  <circle cx="10" cy="110" r="4.5" fill="#f68b1e" stroke="white" strokeWidth="1.5" />
                  <circle cx="120" cy="90" r="4.5" fill="#f68b1e" stroke="white" strokeWidth="1.5" />
                  <circle cx="230" cy="45" r="4.5" fill="#f68b1e" stroke="white" strokeWidth="1.5" />
                  <circle cx="340" cy="50" r="4.5" fill="#f68b1e" stroke="white" strokeWidth="1.5" />
                  <circle cx="450" cy="25" r="4.5" fill="#f68b1e" stroke="white" strokeWidth="1.5" />
                </svg>

                {/* X Axis Labels */}
                <div className="flex justify-between px-2 text-[10px] text-gray-400 font-extrabold uppercase mt-2">
                  <span>Jan</span>
                  <span>Feb</span>
                  <span>Mar</span>
                  <span>Apr</span>
                  <span>May (current)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2">
              <h1 className="text-xl font-black text-gray-900 dark:text-gray-100">Manage Marketplace Offerings</h1>
              <button
                onClick={() => {
                  if (showAddForm) resetForm();
                  else setShowAddForm(true);
                }}
                className="px-4 py-2 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-xs rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
              >
                {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {showAddForm ? 'Cancel Operation' : 'Add Product Item'}
              </button>
            </div>

            {/* Create / Edit Form screen Overlay */}
            {showAddForm && (
              <form onSubmit={handleCreateOrUpdateProduct} className="bg-amber-50/10 border border-amber-100 rounded-xl p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm text-gray-800 border-b pb-2 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#f68b1e]" />
                  {editingProduct ? 'Edit Catalog Listing' : 'List New Storefront Product'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Product Title *</label>
                    <input
                      type="text" required placeholder="e.g. Tecno Camon 30 Pro (256+12GB)"
                      value={title} onChange={e => setTitle(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Brand Manufacturer *</label>
                    <input
                      type="text" required placeholder="e.g. Tecno"
                      value={brand} onChange={e => setBrand(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Category *</label>
                    <select
                      value={category} onChange={e => setCategory(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-bold focus:ring-1 focus:ring-[#f68b1e]"
                    >
                      <option value="Groceries">Groceries</option>
                      <option value="Phones">Phones</option>
                      <option value="Laptops">Laptops</option>
                      <option value="Fashion">Fashion</option>
                      <option value="Home Appliances">Home Appliances</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Beauty Products">Beauty Products</option>
                      <option value="Gaming">Gaming</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Stock Units in Warehouse *</label>
                    <input
                      type="number" required placeholder="e.g. 50" min="1"
                      value={stock} onChange={e => setStock(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Promo Price (Naira) *</label>
                    <input
                      type="number" required placeholder="e.g. 154000" min="1"
                      value={price} onChange={e => setPrice(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Regular Price (Naira)</label>
                    <input
                      type="number" placeholder="Optional original higher price"
                      value={originalPrice} onChange={e => setOriginalPrice(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Discount Percentage (%)</label>
                    <input
                      type="number" placeholder="0" min="0" max="99"
                      value={discount} onChange={e => setDiscount(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                    />
                  </div>

                  <div className="sm:col-span-1 space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Product Image *</label>
                    <div className="space-y-2">
                       <div className="flex gap-2">
                         <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-gray-50 dark:bg-slate-800 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-lg cursor-pointer hover:border-orange-400 transition-all group">
                           <Upload className="h-4 w-4 text-gray-400 group-hover:text-[#f68b1e]" />
                           <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Select Picture</span>
                           <input 
                             type="file" 
                             accept="image/*" 
                             className="hidden" 
                             onChange={(e) => {
                               const file = e.target.files?.[0];
                               if (file) {
                                 const reader = new FileReader();
                                 reader.onloadend = () => {
                                   setImage(reader.result as string);
                                 };
                                 reader.readAsDataURL(file);
                               }
                             }}
                           />
                         </label>
                         {image && (
                           <div className="h-10 w-10 rounded-lg border border-gray-200 overflow-hidden relative group">
                             <img src={image} className="h-full w-full object-cover" alt="Preview" />
                             <button 
                               type="button"
                               onClick={() => setImage('')}
                               className="absolute inset-0 bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                               <Trash2 className="h-3 w-3" />
                             </button>
                           </div>
                         )}
                       </div>
                       <div className="relative">
                         <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                           <LinkIcon className="h-3 w-3 text-gray-400" />
                         </div>
                         <input
                           type="url" placeholder="Or paste image web URL..."
                           value={image} onChange={e => setImage(e.target.value)}
                           className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg py-2.5 pl-8 pr-4 text-xs font-semibold focus:ring-1 focus:ring-[#f68b1e]"
                         />
                       </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-xs font-black text-gray-400 uppercase">Full Feature Description</label>
                    <textarea
                      rows={3} placeholder="Describe your product specifications, color, warranty covers..."
                      value={description} onChange={e => setDescription(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs font-medium focus:ring-1 focus:ring-[#f68b1e] resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button" onClick={resetForm}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-xs rounded-lg cursor-pointer flex items-center gap-1"
                  >
                    Save & Submit Listing
                  </button>
                </div>
              </form>
            )}

            {/* List Table of products */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-600">
                  <thead className="bg-gray-50 text-gray-400 font-black uppercase text-[10px] tracking-wider border-b">
                    <tr>
                      <th className="px-5 py-3.5">Listing Info</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Pricing</th>
                      <th className="px-5 py-3.5">In Stock</th>
                      <th className="px-5 py-3.5">Approval State</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {vendorProducts.length > 0 ? (
                      vendorProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="px-5 py-4 flex items-center gap-3">
                            <img src={p.image} alt="" className="h-8 w-8 object-contain rounded border shrink-0 bg-gray-50" />
                            <div className="min-w-0">
                              <p className="font-extrabold text-gray-800 truncate max-w-[150px]">{p.title}</p>
                              <span className="text-[10px] text-gray-400 font-bold">{p.brand}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 font-bold text-gray-700">{p.category}</td>
                          <td className="px-5 py-4">
                            <span className="font-black text-gray-800">{formatNaira(p.price)}</span>
                            {p.discount > 0 && (
                              <span className="block text-[10px] text-red-500 font-extrabold">-{p.discount}% OFF</span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${p.stock > 5 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                              {p.stock} units
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            {p.isApproved ? (
                              <span className="inline-flex items-center gap-1 text-green-600 text-[10px] font-extrabold uppercase">
                                <CheckCircle className="h-3.5 w-3.5 fill-green-50 text-green-600" /> Active Sold
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-500 text-[10px] font-extrabold uppercase">
                                <AlertCircle className="h-3.5 w-3.5 text-amber-500" /> Under Review
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-right space-x-1 whitespace-nowrap">
                            <button
                              onClick={() => startEditProduct(p)}
                              className="p-1 text-gray-450 hover:text-orange-500 rounded hover:bg-orange-50 cursor-pointer"
                              title="Edit product"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProductClick(p.id)}
                              className="p-1 text-gray-450 hover:text-red-500 rounded hover:bg-red-50 cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="text-center py-10 text-gray-400">
                          Empty Catalog. Submit your first marketplace item above!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CUSTOMER ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black text-gray-900 pb-2">Client Orders Received</h1>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto animate-in fade-in duration-100">
                <table className="w-full text-left text-xs text-gray-650 font-medium">
                  <thead className="bg-gray-50 text-gray-400 font-extrabold text-[10px] uppercase border-b">
                    <tr>
                      <th className="px-5 py-3">Order Code</th>
                      <th className="px-5 py-3">Purchased Items Details</th>
                      <th className="px-5 py-3">Total Earned</th>
                      <th className="px-5 py-3">Logistics State</th>
                      <th className="px-5 py-3 text-right">Dispatch Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {vendorOrders.length > 0 ? (
                      vendorOrders.map((order) => {
                        const storeItems = order.items.filter(it => it.vendorId === vendorId);
                        const storeItemsTotal = storeItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

                        return (
                          <tr key={order.id} className="hover:bg-gray-50/30">
                            <td className="px-5 py-4 font-bold text-gray-800">
                              #{order.id.slice(-5)}
                            </td>
                            <td className="px-5 py-4 space-y-1">
                              {storeItems.map((st, i) => (
                                <p key={i} className="font-extrabold text-gray-800">
                                  {st.title} <span className="text-gray-450 text-[11px] font-normal">x {st.quantity}</span>
                                </p>
                              ))}
                            </td>
                            <td className="px-5 py-4 font-black text-[#f68b1e]">
                              {formatNaira(storeItemsTotal)}
                            </td>
                            <td className="px-5 py-4">
                              <span className={`px-2 py-0.5 rounded font-black uppercase text-[9px] ${
                                order.status === 'delivered' ? 'bg-green-50 text-green-700' :
                                order.status === 'processing' ? 'bg-amber-50 text-amber-700' :
                                order.status === 'shipped' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-505'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right space-x-1">
                              {order.status === 'pending' && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'processing')}
                                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[10px] rounded uppercase cursor-pointer transition-colors"
                                >
                                  Mark processing
                                </button>
                              )}
                              {order.status === 'processing' && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'shipped')}
                                  className="px-2.5 py-1 bg-blue-500 hover:bg-blue-600 text-white font-extrabold text-[10px] rounded uppercase cursor-pointer transition-colors"
                                >
                                  Mark Shipped
                                </button>
                              )}
                              {order.status === 'shipped' && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                  className="px-2.5 py-1 bg-green-500 hover:bg-green-600 text-white font-extrabold text-[10px] rounded uppercase cursor-pointer transition-colors"
                                >
                                  Confirm Delivery
                                </button>
                              )}
                              {order.status === 'delivered' && (
                                <span className="text-xs text-green-600 font-extrabold">✓ Completed</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-gray-400">
                          No customer orders received yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
