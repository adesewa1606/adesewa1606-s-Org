/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShoppingBag, 
  ChevronRight, 
  Calendar, 
  ExternalLink,
  Package,
  Clock,
  ArrowLeft,
  RotateCcw,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { Order, OrderStatus } from '../types';
import OrderStatusTracking from './OrderStatusTracking';

interface OrdersViewProps {
  orders: Order[];
  onBack: () => void;
  onReorder: (order: Order) => void;
}

export default function OrdersView({ orders, onBack, onReorder }: OrdersViewProps) {
  const [activeFilter, setActiveFilter] = useState<OrderStatus | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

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

  const filteredOrders = (activeFilter === 'all' 
    ? orders 
    : orders.filter(o => o.status === activeFilter))
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const statuses: { key: OrderStatus | 'all'; label: string }[] = [
    { key: 'all', label: 'All Orders' },
    { key: 'pending', label: 'Pending' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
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

      {/* Filters and Sorting */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl p-1.5 flex flex-wrap gap-1 shadow-sm overflow-x-auto whitespace-nowrap scrollbar-hide flex-1 w-full">
          {statuses.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveFilter(s.key)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                activeFilter === s.key 
                  ? 'bg-[#f68b1e] text-white shadow-md shadow-orange-200 dark:shadow-none' 
                  : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl p-1.5 flex shadow-sm shrink-0 items-center gap-2 group w-full md:w-auto">
          <div className="pl-3 py-2 flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest border-r border-gray-100 dark:border-slate-800 pr-3">
            <ArrowUpDown className="h-3 w-3 text-[#f68b1e]" /> Sort
          </div>
          <select 
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            className="bg-transparent text-[10px] font-black uppercase tracking-widest px-4 py-2 outline-none cursor-pointer text-gray-700 dark:text-gray-300 appearance-none flex-1 md:flex-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {filteredOrders.length > 0 ? (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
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
                    <motion.span 
                      animate={['pending', 'processing', 'shipped'].includes(order.status) ? {
                        opacity: [1, 0.6, 1],
                        scale: [1, 1.02, 1],
                      } : {}}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {order.status}
                    </motion.span>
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

                <div className="flex flex-col justify-between items-end gap-4">
                   <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-700 w-full md:w-auto">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Shipping Destination</p>
                      <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{order.shippingAddress.name}</p>
                      <p className="text-[10px] text-gray-500 font-medium truncate max-w-[200px]">
                        {order.shippingAddress.address}, {order.shippingAddress.city}
                      </p>
                   </div>
                   
                   <button 
                    onClick={() => onReorder(order)}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[#f68b1e] dark:hover:bg-[#f68b1e] dark:hover:text-white transition-all cursor-pointer shadow-lg active:scale-95"
                   >
                     <RotateCcw className="h-4 w-4" /> Buy it Again
                   </button>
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
            {activeFilter === 'all' ? <ShoppingBag className="h-10 w-10" /> : <Filter className="h-10 w-10" />}
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight">
              {activeFilter === 'all' ? 'No acquisition history found' : `No ${activeFilter} orders found`}
            </h2>
            <p className="text-sm text-gray-500 max-w-sm mx-auto font-medium">
              {activeFilter === 'all' 
                ? "It appears your transaction pool is currently empty. Explore our verified catalogs to initiate your first purchase."
                : `We couldn't find any orders with the status "${activeFilter}" in our registry.`}
            </p>
          </div>
          {activeFilter === 'all' ? (
            <button 
              onClick={onBack}
              className="px-8 py-3 bg-[#f68b1e] hover:bg-orange-600 text-white font-black text-xs rounded-xl uppercase tracking-widest shadow-xl transition-all active:scale-95 cursor-pointer"
            >
              Discover Products
            </button>
          ) : (
            <button 
              onClick={() => setActiveFilter('all')}
              className="px-8 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-black text-xs rounded-xl uppercase tracking-widest shadow-xl transition-all active:scale-95 cursor-pointer"
            >
              Show All Orders
            </button>
          )}
        </div>
      )}
    </div>
  );
}
