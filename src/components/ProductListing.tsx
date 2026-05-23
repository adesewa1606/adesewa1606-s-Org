/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Filter, SlidersHorizontal, Grid3X3, ArrowUpDown, RefreshCw } from 'lucide-react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface ProductListingProps {
  products: Product[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  wishlist?: string[];
  onToggleWishlist?: (product: Product) => void;
}

type SortOption = 'popularity' | 'price_asc' | 'price_desc' | 'rating_desc';

export default function ProductListing({
  products,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onProductClick,
  onAddToCart,
  wishlist = [],
  onToggleWishlist,
}: ProductListingProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(600000);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  // Dynamically extract active brands based on current category
  const brands = useMemo(() => {
    const list = products.filter(
      (p) => (activeCategory === 'All' || p.category === activeCategory) && p.isApproved
    );
    const uniqueBrands = Array.from(new Set(list.map((p) => p.brand)));
    return ['All', ...uniqueBrands];
  }, [products, activeCategory]);

  // Combined Filtering Logic
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // 1. Approved filter
    list = list.filter(p => p.isApproved);

    // 2. Category Filter
    if (activeCategory !== 'All') {
      list = list.filter((p) => p.category === activeCategory);
    }

    // 3. Search query filter
    if (searchQuery.trim().length > 0) {
      const queryStr = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(queryStr) ||
          p.brand.toLowerCase().includes(queryStr) ||
          p.category.toLowerCase().includes(queryStr) ||
          p.description.toLowerCase().includes(queryStr)
      );
    }

    // 4. Brand Filter
    if (selectedBrand !== 'All') {
      list = list.filter((p) => p.brand === selectedBrand);
    }

    // 5. Price Limit Filter
    list = list.filter((p) => p.price <= maxPrice);

    // 6. Sorting Logic
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating_desc') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      // Default / popularity (based on review count)
      list.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    return list;
  }, [products, activeCategory, searchQuery, selectedBrand, maxPrice, sortBy]);

  const clearAllFilters = () => {
    setSelectedBrand('All');
    setMaxPrice(600000);
    setSortBy('popularity');
    onSelectCategory('All');
  };

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
      {/* Desktop sidebar filters column */}
      <div className="lg:col-span-1">
        <div className="sticky top-28 bg-white rounded-xl border border-gray-150 p-5 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5 text-gray-900 font-extrabold uppercase tracking-tight text-sm">
              <div className="bg-orange-50 p-1.5 rounded-lg">
                <Filter className="h-4 w-4 text-[#f68b1e]" />
              </div>
              <span>Filter Catalog</span>
            </div>
            {(activeCategory !== 'All' || selectedBrand !== 'All' || maxPrice < 600000) && (
              <button
                onClick={clearAllFilters}
                className="text-[10px] font-black text-red-500 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer bg-red-50/50 px-2 py-1 rounded uppercase tracking-widest border border-red-100"
              >
                <RefreshCw className="h-2.5 w-2.5 animate-spin-slow" /> Clear
              </button>
            )}
          </div>

          {/* Active Category Display helper */}
          <div className="space-y-2.5">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Selected Department
            </h3>
            <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold text-[13px] shadow-sm flex items-center justify-between group overflow-hidden">
              <span className="truncate">{activeCategory === 'All' ? 'Global Collection' : activeCategory}</span>
              <div className="h-1.5 w-1.5 rounded-full bg-[#f68b1e] animate-pulse shrink-0" />
            </div>
          </div>

          {/* Brands Selection Filter */}
          {brands.length > 1 && (
            <div className="space-y-3">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Browse Official Brands
              </h3>
              <div className="space-y-1 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                {brands.map((brandName) => (
                  <label
                    key={brandName}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs cursor-pointer select-none font-bold transition-all ${
                      selectedBrand === brandName 
                        ? 'bg-orange-50 text-[#f68b1e] border border-orange-100' 
                        : 'text-gray-600 hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <input
                      type="radio"
                      name="filter_brand"
                      checked={selectedBrand === brandName}
                      onChange={() => setSelectedBrand(brandName)}
                      className="hidden"
                    />
                    <div className={`h-4 w-4 rounded-full border flex items-center justify-center transition-all ${
                      selectedBrand === brandName ? 'border-[#f68b1e] bg-white' : 'border-gray-300 bg-white'
                    }`}>
                      {selectedBrand === brandName && (
                        <div className="h-2 w-2 rounded-full bg-[#f68b1e]" />
                      )}
                    </div>
                    <span className="truncate">{brandName}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price Range Filter */}
          <div className="space-y-4 pt-4 border-t border-gray-50">
            <div className="flex justify-between items-end">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">
                Budget Ceiling
              </h3>
              <span className="text-xs font-black text-[#f68b1e] bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
                {formatNaira(maxPrice)}
              </span>
            </div>
            <div className="px-1">
              <input
                type="range"
                min="5000"
                max="600000"
                step="5000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#f68b1e]"
              />
            </div>
            <div className="flex justify-between text-[9px] text-gray-400 font-extrabold uppercase tracking-tighter">
              <span>MIN: ₦5K</span>
              <span>MAX: ₦600K</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main product listings column */}
      <div className="lg:col-span-3 space-y-3">
        {/* Dynamic header / Sorting controls */}
        <div className="bg-white rounded-md border border-gray-200 p-3 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-gray-400">
              {searchQuery.trim().length > 0 ? 'SEARCH FINDINGS' : 'CATALOGUE'}
            </span>
            <h1 className="text-lg font-black text-gray-900 leading-tight">
              {filteredProducts.length} Product{filteredProducts.length !== 1 && 's'} Found
            </h1>
          </div>

          {/* Sorting */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <ArrowUpDown className="h-4 w-4 text-gray-400 shrink-0" />
            <span className="text-xs text-gray-500 font-semibold shrink-0">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full md:w-auto bg-gray-50 border border-gray-200 text-xs font-bold rounded-lg px-2.5 py-1.5 text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#f68b1e] cursor-pointer"
            >
              <option value="popularity">Most Popular / Highly Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Best Customer Ratings</option>
            </select>
          </div>
        </div>

        {/* Dynamic Grid Results */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredProducts.map((p) => (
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
          /* Empty state */
          <div className="bg-white rounded-md border border-gray-200 py-12 px-4 text-center shadow-sm space-y-4 flex flex-col items-center justify-center font-medium">
            <div className="h-16 w-16 bg-orange-50 text-[#f68b1e] rounded-full flex items-center justify-center shadow-inner">
              <Grid3X3 className="h-8 w-8" />
            </div>
            <div className="max-w-md space-y-1">
              <h2 className="text-lg font-extrabold text-gray-800">No matching products found</h2>
              <p className="text-sm text-gray-500">
                we couldn’t find any items matching your filter constraints. Try adjusting your brand options, maximum price limits, or search terms.
              </p>
            </div>
            <button
              onClick={clearAllFilters}
              className="px-5 py-2.5 bg-[#f68b1e] hover:bg-orange-600 text-white font-bold text-sm rounded-lg shadow-sm transition-transform active:scale-95 cursor-pointer"
            >
              Clear All Search Queries
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
