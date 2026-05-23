/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, ShoppingCart, Store, Heart } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface ProductCardProps {
  key?: string;
  product: Product;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
}

export default function ProductCard({ 
  product, 
  onProductClick, 
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
}: ProductCardProps) {
  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    return (
      <div className="flex items-center gap-0.5 text-amber-500">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-3 w-3 ${
              i < fullStars
                ? 'fill-amber-500 text-amber-500'
                : i === fullStars && hasHalf
                ? 'fill-amber-500/50 text-amber-500'
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-[11px] font-bold text-gray-500 ml-1">({product.reviewsCount})</span>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ 
        y: -6, 
        borderColor: '#f68b1e',
        boxShadow: "0 12px 24px -10px rgba(246, 139, 30, 0.2), 0 4px 12px -5px rgba(0, 0, 0, 0.05)"
      }}
      className="group bg-white rounded-xl border border-gray-150 overflow-hidden transition-all flex flex-col justify-between p-3 relative h-full"
    >
      {/* Product Image Stage */}
      <div 
        onClick={() => onProductClick(product)}
        className="relative pt-[100%] bg-slate-50/50 rounded-lg overflow-hidden cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-contain p-3 group-hover:scale-108 transition-transform duration-500 ease-out"
        />
        
        {/* Wishlist Heart Icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleWishlist) {
              onToggleWishlist(product);
            }
          }}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/95 hover:bg-white text-gray-400 hover:text-red-500 shadow-sm border border-gray-100 transition-all hover:scale-115 active:scale-90 cursor-pointer z-10 flex items-center justify-center animate-in fade-in zoom-in-50 duration-200"
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart 
            className={`h-4 w-4 transition-colors duration-150 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`}
          />
        </button>
        
        {/* Discount Badge */}
        {product.discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-orange-50 text-[#f68b1e] font-black text-[10px] px-2 py-0.5 rounded border border-orange-100 shadow-xs uppercase tracking-wider">
            -{product.discount}% OFF
          </span>
        )}

        {/* Category Label Overlay */}
        <span className="absolute bottom-2.5 right-2.5 bg-slate-900/80 backdrop-blur-xs text-white font-black text-[8px] px-2 py-0.5 rounded uppercase tracking-widest scale-95 group-hover:scale-100 transition-transform">
          {product.category}
        </span>
      </div>

      {/* Product Details Section */}
      <div className="p-1.5 pt-3.5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          {/* Brand Name */}
          <p className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest leading-none">
            {product.brand}
          </p>

          {/* Title */}
          <h3 
            onClick={() => onProductClick(product)}
            className="font-extrabold text-xs text-gray-800 line-clamp-2 hover:text-[#f68b1e] cursor-pointer min-h-[34px] leading-snug transition-colors"
          >
            {product.title}
          </h3>

          {/* Ratings */}
          {renderStars(product.rating)}

          {/* Store / Vendor Name */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-2 py-1 rounded-md text-[9px] font-bold text-gray-500 w-fit">
            <Store className="h-3 w-3 text-[#f68b1e]" />
            <span className="truncate max-w-[120px]">{product.vendorName}</span>
          </div>
        </div>

        {/* Pricing structure & Add to Cart Action */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-1.5">
          <div className="flex flex-col">
            <span className="text-sm font-black text-gray-900 leading-tight">
              {formatNaira(product.price)}
            </span>
            {product.discount > 0 && (
              <span className="text-[10px] text-gray-400 line-through leading-none font-medium">
                {formatNaira(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Cart Button */}
          <button
            onClick={() => onAddToCart(product, 1)}
            className="bg-orange-50 hover:bg-[#f68b1e] text-[#f68b1e] hover:text-white p-2.5 rounded-lg border border-orange-100 hover:border-transparent transition-all active:scale-90 cursor-pointer flex items-center justify-center shadow-xs hover:shadow-sm"
            title="Add to Cart"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
