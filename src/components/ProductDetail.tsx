/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Star, 
  ShoppingCart, 
  Store, 
  ShieldCheck, 
  Truck, 
  ArrowLeft,
  ChevronRight,
  ThumbsUp,
  RefreshCw,
  Clock
} from 'lucide-react';
import { Product } from '../types';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onViewStore: (vendorId: string, storeName: string) => void;
}

export default function ProductDetail({
  product,
  onBack,
  onAddToCart,
  onViewStore,
}: ProductDetailProps) {
  const [qty, setQty] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  const handleAddToCartClick = () => {
    onAddToCart(product, qty);
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2000);
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5 text-amber-500">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${
              i < Math.floor(rating)
                ? 'fill-amber-500 text-amber-500'
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-xs font-bold text-gray-500 ml-1">
          {rating.toFixed(1)} star ratings out of {product.reviewsCount} customer experiences
        </span>
      </div>
    );
  };

  // Mock reviewer profiles based on traditional name sets
  const MOCK_REVIEWS = [
    {
      name: 'Nneka O.',
      date: 'May 12, 2026',
      rating: 5,
      comment: 'Absolutely love this Jumia purchase! The delivery was swift and it arrived in perfect condition. Tested and trusted fully.',
    },
    {
      name: 'Chinedu E.',
      date: 'April 28, 2026',
      rating: 4,
      comment: 'Excellent customer service from the seller, Slot Tech. Original packaging and works as promised in the online description manual.',
    }
  ];

  return (
    <div className="space-y-6">
      {/* Return Path Navigation */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-[#f68b1e] transition-colors cursor-pointer w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to listings / products catalog</span>
      </button>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Big Product Image wrapper */}
        <div className="md:col-span-5 bg-white rounded-xl border border-gray-100 p-6 flex items-center justify-center min-h-[400px] shadow-sm relative">
          <img
            src={product.image}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="max-h-[350px] object-contain"
          />
          {product.discount > 0 && (
            <span className="absolute top-4 left-4 bg-orange-600 text-white font-black text-xs px-3 py-1 rounded-sm shadow">
              -{product.discount}% OFF
            </span>
          )}
        </div>

        {/* Center/Right Column: Titles, pricing, cart actions */}
        <div className="md:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
            
            {/* Headers */}
            <div className="space-y-1">
              <span className="text-xs font-black text-[#f68b1e] uppercase tracking-widest bg-orange-50 px-2 py-0.5 rounded">
                Official {product.brand} Brand Product
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-tight">
                {product.title}
              </h1>
              <div className="pt-2">{renderStars(product.rating)}</div>
            </div>

            <hr className="border-gray-100" />

            {/* Price Box */}
            <div className="space-y-1">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Price Structure
              </span>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-gray-900">
                  {formatNaira(product.price)}
                </span>
                {product.discount > 0 && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      {formatNaira(product.originalPrice)}
                    </span>
                    <span className="bg-orange-100 text-[#f68b1e] text-xs font-black px-2 py-0.5 rounded-sm">
                      Save {formatNaira(product.originalPrice - product.price)}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-green-600 font-extrabold flex items-center gap-1 pt-1">
                <ShieldCheck className="h-3.5 w-3.5" /> JumiaPay pricing active. Lowest price matched.
              </p>
            </div>

            <hr className="border-gray-100" />

            {/* Quantity Selector & Action */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="space-y-1">
                <span className="block text-xs text-gray-400 font-bold uppercase tracking-wider">
                  Select Quantity
                </span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50 h-11 w-28">
                  <button
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="flex-1 font-extrabold text-[#f68b1e] hover:bg-gray-100 h-full cursor-pointer select-none transition-colors border-r"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-black text-sm text-gray-800">
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty((prev) => Math.min(product.stock, prev + 1))}
                    className="flex-1 font-extrabold text-[#f68b1e] hover:bg-gray-100 h-full cursor-pointer select-none transition-colors border-l"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Add To Cart CTA */}
              <div className="flex-1 mt-5 min-w-[200px]">
                <button
                  onClick={handleAddToCartClick}
                  className="w-full h-11 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-sm rounded-lg flex items-center justify-center gap-2 shadow-md shadow-orange-100 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span>Add To Cart ({qty} item{qty !== 1 && 's'})</span>
                </button>
                {addedMessage && (
                  <p className="text-[#f68b1e] text-[11px] font-bold text-center mt-1 animate-pulse">
                    ✓ Basket updated successfully!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Logistics & Seller Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Vendor Portal info card */}
            <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                  Storefront Information
                </span>
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 bg-orange-100 text-[#f68b1e] rounded-lg flex items-center justify-center">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-800 leading-tight">
                      {product.vendorName}
                    </h4>
                    <p className="text-[11px] text-[#f68b1e] font-semibold">
                      Bronze Verified Seller
                    </p>
                  </div>
                </div>
              </div>

              {/* View Vendor Store Action */}
              <button
                onClick={() => onViewStore(product.vendorId, product.vendorName)}
                className="w-full text-center py-2 bg-orange-50 hover:bg-orange-100 text-[#f68b1e] rounded-lg text-xs font-bold transition-colors cursor-pointer border border-amber-100"
              >
                Visit Storefront Boutique <ChevronRight className="h-3 w-3 inline" />
              </button>
            </div>

            {/* Shipping Specs card */}
            <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-3">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                Shipping & Returns
              </span>
              <div className="space-y-2 text-xs text-gray-650 font-medium">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-orange-500" />
                  <span>Delivery to Lagos State within <b className="text-gray-800 font-bold">48 Hours</b></span>
                </div>
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-green-500" />
                  <span>Free 7-day returns on unused product seals</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  <span>Full official brand warrantee coverage</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Specs Tabs section */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 md:p-8 shadow-sm space-y-3">
        <h2 className="text-base font-black text-gray-800 uppercase tracking-wide">
          Product Details & Specification Booklet
        </h2>
        <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
          {product.description}
        </p>
      </div>

      {/* Customer Reviews feedback grid */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
        <h2 className="text-md font-black text-gray-800 uppercase tracking-wide border-b border-gray-150 pb-2">
          Customer Verified Product Reviews ({product.reviewsCount})
        </h2>
        
        <div className="space-y-4 divide-y divide-gray-100">
          {MOCK_REVIEWS.map((rev, index) => (
            <div key={index} className="pt-4 first:pt-0 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-gray-800">{rev.name}</span>
                <span className="text-xs text-gray-400">{rev.date}</span>
              </div>
              <div className="flex gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-gray-305'}`}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-600 leading-relaxed font-semibold italic">
                "{rev.comment}"
              </p>
              <div className="pt-1 flex items-center gap-1.5 text-[11px] font-bold text-gray-400">
                <ThumbsUp className="h-3 w-3" /> Was this review helpful? (Yes)
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
