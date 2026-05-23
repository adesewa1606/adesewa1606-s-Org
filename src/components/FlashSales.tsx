/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Flame, Clock } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface FlashSalesProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function FlashSales({ products, onProductClick, onAddToCart }: FlashSalesProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 18 });

  // Ticking Countdown Clock
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          // Reset to 6 hours for infinite sandbox looping
          return { hours: 6, minutes: 0, seconds: 0 };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Filter products with high discounts (> 20%) to show on Flash Sale
  const flashSaleItems = products
    .filter((p) => p.discount >= 20 && p.isApproved)
    .slice(0, 5);

  // Formatter for Currency
  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  if (flashSaleItems.length === 0) return null;

  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-200 overflow-hidden mb-6">
      {/* Header Bar */}
      <div className="bg-[#e61601] text-white p-3 flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="flex items-center gap-4 font-bold text-xs sm:text-sm">
          <span className="tracking-tight">⚡ FLASH SALES</span>
          <span className="bg-white text-[#e61601] px-2 py-0.5 rounded text-xs font-mono font-black tracking-widest">
            {String(timeLeft.hours).padStart(2, '0')}h : {String(timeLeft.minutes).padStart(2, '0')}m : {String(timeLeft.seconds).padStart(2, '0')}s
          </span>
        </div>
        <div className="text-xs uppercase font-bold cursor-pointer hover:underline">See All &gt;</div>
      </div>

      {/* Product List */}
      <div className="bg-white p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {flashSaleItems.map((item) => {
          // Custom stock claims for mock aesthetics
          const stockClaimedPercent = Math.min(
            92,
            Math.max(15, Math.floor((100 - item.stock * 3) + parseFloat(item.id.slice(-1)) * 5 || 40))
          );
          const stockRemaining = Math.max(2, item.stock - 5);

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              whileHover={{ 
                y: -5,
                borderColor: '#e61601',
                boxShadow: "0 10px 20px -10px rgba(230, 22, 1, 0.2), 0 4px 6px -4px rgba(230, 22, 1, 0.1)"
              }}
              className="group bg-white border border-gray-200 rounded-xl p-3 hover:shadow-md flex flex-col justify-between"
            >
              {/* Image with discount bubble */}
              <div 
                onClick={() => onProductClick(item)}
                className="relative overflow-hidden rounded bg-[#f1f1f2] aspect-square flex items-center justify-center cursor-pointer mb-2"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[85%] max-w-[85%] object-contain transition-transform group-hover:scale-105 duration-300"
                />
                <span className="absolute top-1 left-1 bg-[#e61601] text-white font-black text-[9px] px-1 py-0.5 rounded-sm">
                  -{item.discount}%
                </span>
              </div>

              {/* Title & Brand */}
              <div className="mb-1">
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-0.5 leading-none">
                  {item.brand}
                </p>
                <h3 
                  onClick={() => onProductClick(item)}
                  className="font-semibold text-xs text-gray-800 truncate hover:text-[#f68b1e] cursor-pointer"
                  title={item.title}
                >
                  {item.title}
                </h3>
              </div>

              {/* Pricing & Stock progress bar */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-bold text-[#e61601]">
                    {formatNaira(item.price)}
                  </span>
                  <span className="text-[10px] line-through text-gray-400 leading-none">
                    {formatNaira(item.originalPrice)}
                  </span>
                  <span className="text-[9px] text-orange-500 bg-orange-50 px-1 py-0.5 rounded font-bold leading-none">
                    -{item.discount}%
                  </span>
                </div>

                {/* Stock Claims Progress Indicator */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-gray-500">
                    <span>{stockRemaining} left</span>
                    <span className="text-[#e61601]">{stockClaimedPercent}% sold</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-[#e61601] to-[#f68b1e] h-full rounded-full transition-all duration-1000"
                      style={{ width: `${stockClaimedPercent}%` }}
                    />
                  </div>
                </div>

                {/* Quick Add To Cart */}
                <button
                  onClick={() => onAddToCart(item, 1)}
                  className="w-full py-1.5 bg-[#f68b1e] hover:bg-orange-600 text-white font-bold text-[10px] rounded shadow-sm active:scale-95 transition-all text-center cursor-pointer uppercase"
                >
                  ADD TO CART
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
