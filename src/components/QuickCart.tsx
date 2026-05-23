/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingCart, Trash2, ChevronRight, X, Minus, Plus } from 'lucide-react';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface QuickCartProps {
  cart: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onViewFullCart: () => void;
  onCheckout: () => void;
}

export default function QuickCart({
  cart,
  onUpdateQty,
  onRemoveItem,
  onViewFullCart,
  onCheckout
}: QuickCartProps) {
  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col h-[calc(100vh-200px)] sticky top-28">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="bg-[#f68b1e] text-white p-1.5 rounded-lg">
            <ShoppingCart className="h-4 w-4" />
          </div>
          <h3 className="font-extrabold text-sm uppercase tracking-tight dark:text-white">Shopping Summary</h3>
        </div>
        <span className="text-[10px] font-black bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-2 py-0.5 rounded-full uppercase tracking-widest">
          {cart.length} Items
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {cart.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {cart.map((item) => (
              <motion.div
                key={item.product.id}
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative flex gap-3 pb-4 border-b border-slate-100 dark:border-slate-800 last:border-0"
              >
                <div className="h-16 w-16 bg-slate-50 dark:bg-slate-800 rounded-xl p-1 flex-shrink-0 border border-slate-100 dark:border-slate-700">
                  <img src={item.product.image} alt="" className="h-full w-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate pr-6">{item.product.title}</p>
                  <p className="text-sm font-black text-[#f68b1e] mt-0.5">{formatNaira(item.product.price)}</p>
                  
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden h-7 bg-white dark:bg-slate-800 shadow-sm">
                      <button 
                        onClick={() => item.quantity > 1 && onUpdateQty(item.product.id, item.quantity - 1)}
                        className="px-2 h-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer text-slate-500"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-black dark:text-white">{item.quantity}</span>
                      <button 
                        onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                        className="px-2 h-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer text-slate-500"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => onRemoveItem(item.product.id)}
                  className="absolute top-0 right-0 p-1 text-slate-300 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center space-y-3 opacity-50">
            <div className="h-12 w-12 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-slate-300" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Basket is empty</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="flex justify-between items-end">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Estimated Total</span>
          <span className="text-xl font-black text-slate-900 dark:text-white leading-none">{formatNaira(subtotal)}</span>
        </div>
        
        <div className="grid grid-cols-1 gap-2">
          <button 
            disabled={cart.length === 0}
            onClick={onCheckout}
            className="w-full bg-[#f68b1e] hover:bg-[#e07b16] disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:cursor-not-allowed text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-orange-500/20 active:scale-95 transition-all cursor-pointer"
          >
            Express Checkout
          </button>
          <button 
            disabled={cart.length === 0}
            onClick={onViewFullCart}
            className="w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-100 py-3 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-50 dark:hover:bg-slate-600 active:scale-95 transition-all cursor-pointer"
          >
            Review Cart Detail
          </button>
        </div>
        
        <p className="text-[9px] text-center text-slate-400 font-bold uppercase tracking-tight px-4">
          Shipping and discounts calculated at terminal checkout stage.
        </p>
      </div>
    </div>
  );
}
