/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, Heart, Trash2, ShoppingCart, Percent } from 'lucide-react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface WishlistViewProps {
  wishlistIds: string[];
  products: Product[];
  onBack: () => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onToggleWishlist: (product: Product) => void;
  onClearWishlist: () => void;
  onAddAllToCart: () => void;
}

export default function WishlistView({
  wishlistIds,
  products,
  onBack,
  onProductClick,
  onAddToCart,
  onToggleWishlist,
  onClearWishlist,
  onAddAllToCart,
}: WishlistViewProps) {
  
  // Filter products that are approved and in the wishlist
  const wishlistedItems = products.filter(
    (p) => wishlistIds.includes(p.id) && p.isApproved
  );

  return (
    <div className="space-y-6">
      {/* Navigation & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-[#f68b1e] transition-colors cursor-pointer w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Marketplace</span>
        </button>

        {wishlistedItems.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              onClick={onAddAllToCart}
              className="flex items-center gap-2 px-4 py-2 bg-[#f68b1e] hover:bg-orange-600 text-white rounded font-bold text-xs shadow-sm transition-transform active:scale-95 cursor-pointer uppercase"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Add All To Cart</span>
            </button>
            <button
              onClick={onClearWishlist}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-red-50 text-red-650 rounded border border-red-100 font-bold text-xs shadow-sm transition-transform active:scale-95 cursor-pointer uppercase"
            >
              <Trash2 className="h-4 w-4 text-red-500" />
              <span>Clear Wishlist</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="bg-orange-100 text-[#f68b1e] p-2 rounded">
            <Heart className="h-5 w-5 fill-[#f68b1e]" />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-950 uppercase tracking-tight">
              My Personal Wishlist
            </h1>
            <p className="text-xs text-gray-500 font-medium">
              You have {wishlistedItems.length} item{wishlistedItems.length !== 1 && 's'} saved to check out or claim later.
            </p>
          </div>
        </div>

        {wishlistedItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {wishlistedItems.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onProductClick={onProductClick}
                onAddToCart={onAddToCart}
                isWishlisted={true}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        ) : (
          /* Empty wishlist state */
          <div className="py-16 text-center max-w-sm mx-auto space-y-4 flex flex-col items-center">
            <div className="h-16 w-16 bg-orange-50 text-orange-250 rounded-full flex items-center justify-center shadow-inner">
              <Heart className="h-8 w-8 text-gray-300" />
            </div>
            <div className="space-y-1">
              <h2 className="text-md font-extrabold text-gray-800 uppercase">Your wishlist is empty</h2>
              <p className="text-xs text-gray-400 font-medium leading-relaxed">
                Found something you like? Tap the heart icon on any product to save it to your personal wishlist coordinates here.
              </p>
            </div>
            <button
              onClick={onBack}
              className="px-5 py-2.5 bg-[#f68b1e] hover:bg-orange-600 text-white font-bold text-xs rounded shadow-sm transition-transform active:scale-95 cursor-pointer uppercase"
            >
              Start Shopping Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
