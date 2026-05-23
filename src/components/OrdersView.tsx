/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ShoppingBag, 
  ChevronRight, 
  Calendar, 
  ExternalLink,
  Package,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { Order } from '../types';
import OrderStatusTracking from './OrderStatusTracking';

interface OrdersViewProps {
  orders: Order[];
  onBack: () => void;
}

export default function OrdersView({ orders, onBack }: OrdersViewProps) {
  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button 
            onClick={onBack}
            className="flex items-center gap-1.5 text-[10px] font-black text-[#f68b1e] uppercase tracking-[0.2em] hover:opacity-80 transition-opacity mb-2 cursor-pointer"
          >
            <ArrowLeft className="h-3 w-3" /> Back to Shopping
          </button>
          <h1 className="text-3xl font-black text-gray-900 dark:text-gray-100 uppercase tracking-tight flex items-center gap-3">
            <ShoppingBag className="h-8 w-8 text-[#f68b1e]" />
            Purchase History
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
            Manage your multi-vendor orders and real-time logistics tracking.
          </p>
        </div>

        <div className="bg-orange-50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 rounded-2xl p-4 flex items-center gap-4">
          <div className="bg-white dark:bg-slate-900 h-10 w-10 rounded-xl flex items-center justify-center shadow-sm">
            <Package className="h-5 w-5 text-[#f68b1e]" />
          </div>
          <div>
            <p className="text-xs font-black text-gray-900 dark:text-gray-100 uppercase tracking-tight">Active Orders</p>
            <p className="text-xl font-black text-[#f68b1e]">{orders.length}</p>
          </div>
        </div>
      </div>

      {orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map((order) => (
            <div 
              key={order.id} 
              className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-150 dark:border-slate-800 shadow-sm overflow-hidden hover:shadow-md transition-all border-l-4 border-l-[#f68b1e]"
            >
              {/* Card Top: Summary Information */}
              <div className="p-6 sm:p-8 flex flex-col md:flex-row justify-between gap-6 border-b border-gray-50 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/10">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="px-3 py-1 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 rounded-lg text-[10px] font-black uppercase tracking-widest">
                      ID: {order.id.slice(0, 8)}
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" /> Date Placed
                      </p>
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <ShoppingBag className="h-3 w-3" /> Total Value
                      </p>
                      <p className="text-sm font-black text-[#f68b1e]">
                        {formatNaira(order.totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                   <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-700">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Shipping Destination</p>
                      <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{order.shippingAddress.name}</p>
                      <p className="text-[10px] text-gray-500 font-medium truncate max-w-[200px]">
                        {order.shippingAddress.address}, {order.shippingAddress.city}
                      </p>
                   </div>
                </div>
              </div>

              {/* Visual Logistics Timeline */}
              <div className="p-4 sm:p-8 bg-white dark:bg-slate-900 border-b border-gray-50 dark:border-slate-800">
                <div className="flex items-center gap-2 mb-2 px-4 sm:px-8">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Live Logistics Status</span>
                </div>
                <OrderStatusTracking status={order.status} />
              </div>

              {/* Card Bottom: Simple Item List */}
              <div className="p-6 bg-gray-50/50 dark:bg-slate-800/10">
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer list-none">
                    <span className="text-xs font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest flex items-center gap-2">
                       Purchased Items ({order.items.length})
                       <ChevronRight className="h-3.5 w-3.5 group-open:rotate-90 transition-transform" />
                    </span>
                    <button className="text-[10px] font-bold text-[#f68b1e] hover:underline flex items-center gap-1">
                      Download Invoice <ExternalLink className="h-3 w-3" />
                    </button>
                  </summary>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-300">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-gray-150 dark:border-slate-800">
                        <div className="h-12 w-12 rounded-lg border border-gray-100 overflow-hidden bg-gray-50 flex items-center justify-center p-1 shrink-0">
                          <img src={item.image} alt={item.title} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-gray-800 dark:text-gray-200 truncate">{item.title}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                            QTY: {item.quantity} | {formatNaira(item.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-gray-200 dark:border-slate-800 rounded-3xl p-20 text-center space-y-6">
          <div className="h-20 w-20 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-gray-300">
            <ShoppingBag className="h-10 w-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight">No acquisition history found</h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto font-medium">It appears your transaction pool is currently empty. Explore our verified catalogs to initiate your first purchase.</p>
          </div>
          <button 
            onClick={onBack}
            className="px-8 py-3 bg-[#f68b1e] hover:bg-orange-600 text-white font-black text-xs rounded-xl uppercase tracking-widest shadow-xl transition-all active:scale-95 cursor-pointer"
          >
            Discover Products
          </button>
        </div>
      )}
    </div>
  );
}
