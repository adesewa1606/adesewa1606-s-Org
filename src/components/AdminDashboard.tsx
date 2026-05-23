/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Shield, 
  Users, 
  Store, 
  ShoppingBag, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Clock,
  Package,
  Award
} from 'lucide-react';
import { Product, Order, UserProfile, OrderStatus } from '../types';
import { useToast } from './Toast';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  users: UserProfile[];
  onApproveProduct: (id: string, isApproved: boolean) => Promise<Product>;
  onDeleteProduct: (id: string) => Promise<boolean>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<Order>;
}

export default function AdminDashboard({
  products,
  orders,
  users,
  onApproveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
}: AdminDashboardProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'approvals' | 'users' | 'orders'>('approvals');

  // Filter pending vs approved products
  const pendingProducts = products.filter(p => !p.isApproved);
  const activeProducts = products.filter(p => p.isApproved);

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

   const handleApprove = async (id: string) => {
    try {
      await onApproveProduct(id, true);
      showToast('Product approved successfully! It is now live for all shoppers on the homepage.', 'success');
    } catch (err) {
      showToast('Error approving product.', 'error');
    }
  };

  const handleReject = async (id: string) => {
    if (confirm('Are you sure you want to delete and reject this pending item?')) {
      try {
        await onDeleteProduct(id);
        showToast('Product rejected and deleted from catalog.', 'info');
      } catch (err) {
        showToast('Error deleting product.', 'error');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 transition-colors duration-300">
      {/* Side Menu Navigation */}
      <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-4 shadow-sm h-fit space-y-4">
        <div className="flex items-center gap-2 px-3 py-1 pb-3 border-b border-gray-100 dark:border-slate-800">
          <Shield className="h-5 w-5 text-[#f68b1e]" />
          <div>
            <h2 className="text-sm font-black text-gray-850 dark:text-gray-100">Jumia HQ Portal</h2>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Executive Admin</span>
          </div>
        </div>

        <nav className="space-y-1">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer group ${
              activeTab === 'approvals' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            <Package className={`h-4 w-4 ${activeTab === 'approvals' ? 'text-[#f68b1e]' : 'text-gray-400 dark:text-gray-500'}`} /> 
            <span className="flex-1 text-left">Moderation Pool</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === 'approvals' ? 'bg-slate-800 dark:bg-slate-200 text-orange-400 dark:text-orange-600' : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500'}`}>
              {pendingProducts.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer group ${
              activeTab === 'users' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            <Users className={`h-4 w-4 ${activeTab === 'users' ? 'text-[#f68b1e]' : 'text-gray-400 dark:text-gray-500'}`} /> 
            <span className="flex-1 text-left">User Registry</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer group ${
              activeTab === 'orders' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            <ShoppingBag className={`h-4 w-4 ${activeTab === 'orders' ? 'text-[#f68b1e]' : 'text-gray-400 dark:text-gray-500'}`} /> 
            <span className="flex-1 text-left">Order Ledger</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeTab === 'orders' ? 'bg-slate-800 dark:bg-slate-200 text-orange-400 dark:text-orange-600' : 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500'}`}>
              {orders.length}
            </span>
          </button>
        </nav>
      </div>

      {/* Viewport content */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TAB 1: PRODUCT APPROVAL MODERATION */}
        {activeTab === 'approvals' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black text-gray-900 dark:text-gray-100 pb-2">Product Moderation Queue</h1>

            {pendingProducts.length > 0 ? (
              <div className="space-y-4">
                {pendingProducts.map(p => (
                  <div 
                    key={p.id}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-gray-105 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between hover:border-orange-100 transition-all"
                  >
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <img src={p.image} alt="" className="h-14 w-14 object-contain rounded border border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 shrink-0" />
                      <div>
                        <span className="inline-block px-2 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400 rounded text-[9px] uppercase font-bold mb-1">
                          Category: {p.category}
                        </span>
                        <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-200 line-clamp-1">{p.title}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold flex items-center gap-1 mt-0.5">
                          <Store className="h-3.5 w-3.5 text-[#f68b1e]" /> Supplied by <b>{p.vendorName}</b>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 border-gray-100 dark:border-slate-800 pt-3 md:pt-0">
                      <div className="text-left md:text-right">
                        <span className="block text-sm font-black text-gray-900 dark:text-gray-100">{formatNaira(p.price)}</span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{p.stock} units available</span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReject(p.id)}
                          className="px-3 py-1.5 border border-red-200 hover:border-red-300 text-red-600 rounded bg-red-50/20 text-xs font-bold cursor-pointer transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleApprove(p.id)}
                          className="px-3 py-1.5 bg-[#f68b1e] hover:bg-orange-600 text-white rounded text-xs font-bold cursor-pointer transition-colors flex items-center gap-1"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Approve Live
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 p-12 text-center shadow-sm space-y-3 max-w-sm mx-auto flex flex-col items-center">
                <CheckCircle className="h-12 w-12 text-green-500" />
                <h3 className="font-extrabold text-gray-800 text-sm">Moderation pipeline clear</h3>
                <p className="text-xs text-gray-500">
                  There are currently no products pending executive approval/moderation in database.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: USER BASE REGISTRY */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black text-gray-900 dark:text-gray-100 pb-2">Marketplace Accounts Base</h1>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto text-xs text-gray-650">
                <table className="w-full text-left font-medium">
                  <thead className="bg-gray-50 dark:bg-slate-800 text-gray-400 dark:text-gray-500 font-black uppercase text-[10px] border-b border-gray-100 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Full Name</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Email Address</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Account Level</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Phone Line</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Action Trace</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {users.map(u => (
                      <tr key={u.uid} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-5 py-4 font-bold text-gray-800 dark:text-gray-200">{u.name}</td>
                        <td className="px-5 py-4 dark:text-gray-400">{u.email}</td>
                        <td className="px-5 py-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tight ${
                            u.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-750 dark:text-purple-400' :
                            u.role === 'vendor' ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-850 dark:text-orange-400' : 'bg-gray-100 dark:bg-slate-800 text-gray-505 dark:text-gray-500'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-semibold text-gray-500 dark:text-gray-500">{u.phone || 'None'}</td>
                        <td className="px-5 py-4">
                          <span className="text-[10px] text-green-600 font-bold uppercase tracking-tight">✓ SECURED Profiling</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COMPLETE ORDERS REGISTRY */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h1 className="text-xl font-black text-gray-900 dark:text-gray-100 pb-2">Marketplace Purchase Ledger</h1>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in duration-100">
              <div className="overflow-x-auto text-xs text-gray-650">
                <table className="w-full text-left font-medium">
                  <thead className="bg-gray-50 dark:bg-slate-800 text-gray-400 dark:text-gray-500 font-black uppercase text-[10px] border-b border-gray-100 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Order ID</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Customer Trace</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Logistics Core</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Order Value</th>
                      <th className="px-5 py-3 tracking-widest text-[9px]">Global Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 dark:divide-slate-800">
                    {orders.map(ord => (
                      <tr key={ord.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-5 py-4 font-black text-gray-800 dark:text-gray-200">#{ord.id.slice(0, 8)}</td>
                        <td className="px-5 py-4">
                          <p className="font-extrabold text-gray-800 dark:text-gray-100">{ord.shopperName}</p>
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-tight">{ord.shippingAddress.city}, {ord.shippingAddress.state}</p>
                        </td>
                        <td className="px-5 py-4 space-y-1">
                          {ord.items.map((it, i) => (
                            <p key={i} className="font-extrabold text-gray-700 dark:text-gray-300">
                              {it.title} <span className="text-gray-400 dark:text-gray-600 font-semibold pr-1">x{it.quantity}</span>
                              <span className="text-[9px] text-gray-400 dark:text-gray-600 font-semibold uppercase tracking-tight italic">({it.vendorId.slice(0, 5)})</span>
                            </p>
                          ))}
                        </td>
                        <td className="px-5 py-4 font-black text-[#f68b1e]">{formatNaira(ord.totalAmount)}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded font-black text-[9px] uppercase tracking-tight ${
                              ord.status === 'delivered' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
                              ord.status === 'processing' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' :
                              ord.status === 'shipped' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' : 'bg-gray-100 dark:bg-slate-800 text-gray-550 dark:text-gray-500'
                            }`}>
                              {ord.status}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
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
