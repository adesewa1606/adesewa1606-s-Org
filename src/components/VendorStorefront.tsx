/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Store, Star, Phone, MapPin, ArrowLeft, ShieldCheck, Award, MessageSquare, Send, User } from 'lucide-react';
import { Product, UserProfile, StoreReview } from '../types';
import ProductCard from './ProductCard';

interface VendorStorefrontProps {
  vendorId: string;
  vendorName: string;
  products: Product[];
  onBack: () => void;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  wishlist?: string[];
  onToggleWishlist?: (product: Product) => void;
  currentUser: UserProfile | null;
  reviews: StoreReview[];
  onSubmitReview: (rating: number, comment: string) => void;
}

export default function VendorStorefront({
  vendorId,
  vendorName,
  products,
  onBack,
  onProductClick,
  onAddToCart,
  wishlist = [],
  onToggleWishlist,
  currentUser,
  reviews,
  onSubmitReview,
}: VendorStorefrontProps) {
  const [activeView, setActiveView] = useState<'products' | 'reviews'>('products');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Filter only products listed by this vendor
  const vendorProducts = products.filter(p => p.vendorId === vendorId && p.isApproved);
  const vendorReviews = reviews.filter(r => r.vendorId === vendorId);
  
  const averageRating = vendorReviews.length > 0 
    ? vendorReviews.reduce((acc, curr) => acc + curr.rating, 0) / vendorReviews.length 
    : 0;

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    
    setIsSubmitting(true);
    // Simulate API delay
    setTimeout(() => {
      onSubmitReview(rating, comment);
      setComment('');
      setRating(5);
      setIsSubmitting(false);
    }, 800);
  };

  // Mock score statistics for multi-vendor details
  const sellerScore = 96;
  const dispatchRate = '98%';

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-bold text-gray-650 hover:text-[#f68b1e] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Marketplace catalog</span>
      </button>

      {/* Hero Storefront Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-indigo-950 text-white rounded-xl p-6 sm:p-8 shadow border border-gray-100 flex flex-col md:flex-row gap-6 justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-orange-100 text-[#f68b1e] rounded-xl flex items-center justify-center border-2 border-orange-250 font-black text-2xl shadow">
            {vendorName[0]}
          </div>
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">{vendorName}</h1>
              <ShieldCheck className="h-5 w-5 text-amber-400 fill-amber-500/20" />
            </div>
            
            {/* Store Rating Badge */}
            <div className="flex items-center gap-1.5 justify-center md:justify-start">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star 
                    key={s} 
                    className={`h-3 w-3 ${s <= Math.round(averageRating) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}`} 
                  />
                ))}
              </div>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest mt-0.5">
                {averageRating > 0 ? averageRating.toFixed(1) : 'No Ratings'} ({vendorReviews.length} Reviews)
              </span>
            </div>

            <p className="text-xs text-gray-300 max-w-md font-medium mt-1">
              Verified Marketplace vendor providing authentic items with guaranteed delivery and retail warranties.
            </p>
          </div>
        </div>

        {/* Accolades & Trust badges */}
        <div className="grid grid-cols-2 gap-4 divide-x divide-gray-750 text-center shrink-0 w-full md:w-auto pt-4 md:pt-0">
          <div className="px-4">
            <span className="block text-2xl font-black text-[#f68b1e]">{sellerScore}%</span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              Seller Score
            </span>
          </div>
          <div className="px-4">
            <span className="block text-2xl font-black text-green-400">{dispatchRate}</span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              Dispatch Speed
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-100 dark:border-slate-800">
        <button 
          onClick={() => setActiveView('products')}
          className={`px-6 py-3 text-xs font-black uppercase tracking-widest transition-all ${
            activeView === 'products' 
              ? 'text-[#f68b1e] border-b-2 border-[#f68b1e]' 
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
          }`}
        >
          Product Catalog
        </button>
        <button 
          onClick={() => setActiveView('reviews')}
          className={`px-6 py-3 text-xs font-black uppercase tracking-widest transition-all ${
            activeView === 'reviews' 
              ? 'text-[#f68b1e] border-b-2 border-[#f68b1e]' 
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
          }`}
        >
          Customer Reviews ({vendorReviews.length})
        </button>
      </div>

      {/* Catalog Listing */}
      {activeView === 'products' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div>
            <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Boutique Listing</span>
            <h2 className="text-lg font-black text-gray-900 dark:text-gray-100">
              Available Storefront Products ({vendorProducts.length})
            </h2>
          </div>

          {vendorProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {vendorProducts.map(p => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onProductClick={onProductClick}
                  onAddToCart={onAddToCart}
                  isWishlisted={wishlist.includes(p.id)}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-150 dark:border-slate-800 p-12 text-center max-w-md mx-auto shadow-sm space-y-4 flex flex-col items-center">
              <div className="h-16 w-16 bg-gray-50 dark:bg-slate-800 text-gray-450 rounded-full flex items-center justify-center shadow-inner">
                <Store className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-805 dark:text-gray-200 text-sm">No items in stock</h3>
                <p className="text-xs text-gray-405 dark:text-gray-500 mt-1">
                  This seller currently doesn't have any products approved in the Jumia catalogue.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reviews Section */}
      {activeView === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Submission Form */}
          <div className="lg:col-span-1 space-y-6">
            {currentUser?.role === 'shopper' ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-150 dark:border-slate-800 p-6 shadow-sm space-y-4 sticky top-24">
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-gray-900 dark:text-gray-100 uppercase tracking-widest flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#f68b1e]" /> Rate this Vendor
                  </h3>
                  <p className="text-[10px] text-gray-500 font-medium uppercase tracking-tight">Your feedback helps others shop safely.</p>
                </div>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Stars</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star 
                            className={`h-6 w-6 ${s <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 dark:text-slate-700'}`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Your Comments</label>
                    <textarea 
                      required
                      placeholder="Describe your transaction experience..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-3 text-xs font-semibold dark:text-gray-200 focus:ring-1 focus:ring-[#f68b1e] outline-none min-h-[100px] resize-none"
                    />
                  </div>

                  <button 
                    disabled={isSubmitting}
                    className="w-full py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                  >
                    {isSubmitting ? 'Transmitting...' : <><Send className="h-3 w-3" /> Submit Feedback</>}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl p-6 text-center space-y-3">
                <div className="h-12 w-12 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto shadow-sm">
                   <User className="h-6 w-6 text-amber-500" />
                </div>
                <p className="text-[10px] font-black text-amber-800 dark:text-amber-400 uppercase tracking-[0.15em]">Shopper Authentication Required</p>
                <p className="text-[10px] text-amber-700 dark:text-amber-500/70 font-medium leading-relaxed">
                  Only verified shoppers with a transaction history can submit storefront ratings.
                </p>
              </div>
            )}
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-4">
             {vendorReviews.length > 0 ? (
               <div className="space-y-3">
                 {vendorReviews.map(review => (
                   <div key={review.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm animate-in fade-in duration-300">
                     <div className="flex justify-between items-start mb-3">
                       <div className="flex items-center gap-3">
                         <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500">
                           {review.shopperName[0]}
                         </div>
                         <div>
                           <p className="text-xs font-black text-gray-800 dark:text-gray-200">{review.shopperName}</p>
                           <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tight">Verified Purchase</p>
                         </div>
                       </div>
                       <div className="flex items-center gap-0.5">
                         {[1, 2, 3, 4, 5].map(s => (
                           <Star key={s} className={`h-2.5 w-2.5 ${s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200 dark:text-slate-700'}`} />
                         ))}
                       </div>
                     </div>
                     <p className="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed italic">
                       "{review.comment}"
                     </p>
                   </div>
                 ))}
               </div>
             ) : (
               <div className="bg-gray-50 dark:bg-slate-800/10 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-3xl p-12 text-center text-gray-400">
                 <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-20" />
                 <p className="text-[10px] font-black uppercase tracking-widest">No customer reviews yet</p>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
}
