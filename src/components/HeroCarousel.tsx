/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Apple, 
  Smartphone, 
  Laptop, 
  Shirt, 
  Tv, 
  Sparkles, 
  Gamepad2, 
  Watch, 
  Refrigerator, 
  Percent, 
  ChevronRight, 
  CheckCircle, 
  Truck,
  ShieldCheck
} from 'lucide-react';

interface HeroCarouselProps {
  onSelectCategory: (category: string) => void;
  activeCategory: string;
}

const CAROUSEL_SLIDES = [
  {
    id: 1,
    title: 'Supermarket Brands Festival',
    subtitle: 'Up to 40% OFF Groceries, Detergents & Home Essentials!',
    bgGradient: 'from-orange-500 to-amber-600',
    tagline: 'FREE delivery for orders above ₦15,000!',
    buttonText: 'Shop Groceries Now',
    categoryLink: 'Groceries'
  },
  {
    id: 2,
    title: 'Latest Smart Phones & Gadgets',
    subtitle: 'Best Prices on Samsung, Infinix, Xiaomi, and Apple.',
    bgGradient: 'from-blue-600 to-cyan-500',
    tagline: 'Get 12 months official brand warranty.',
    buttonText: 'Explore Phones',
    categoryLink: 'Phones'
  },
  {
    id: 3,
    title: 'Work & Study Laptops Mega Sale',
    subtitle: 'High performance HP, Dell & Lenovo starting from ₦380,000.',
    bgGradient: 'from-purple-600 to-pink-500',
    tagline: 'Includes free multi-functional laptop bag.',
    buttonText: 'View Deals',
    categoryLink: 'Laptops'
  }
];

const CATEGORY_ITEMS = [
  { name: 'Groceries', icon: Apple, color: 'text-green-600' },
  { name: 'Phones', icon: Smartphone, color: 'text-blue-500' },
  { name: 'Laptops', icon: Laptop, color: 'text-indigo-500' },
  { name: 'Fashion', icon: Shirt, color: 'text-pink-500' },
  { name: 'Home Appliances', icon: Refrigerator, color: 'text-emerald-500' },
  { name: 'Electronics', icon: Tv, color: 'text-red-500' },
  { name: 'Beauty Products', icon: Sparkles, color: 'text-fuchsia-500' },
  { name: 'Gaming', icon: Gamepad2, color: 'text-violet-500' },
  { name: 'Accessories', icon: Watch, color: 'text-amber-500' },
];

export default function HeroCarousel({ onSelectCategory, activeCategory }: HeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto scroll carousel slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const selectCategory = (catName: string) => {
    onSelectCategory(catName);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8 mt-2">
      {/* Sidebar Categories Column */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-150 dark:border-slate-800 p-2 lg:col-span-1 hidden lg:block overflow-hidden relative">
        <div className="absolute top-0 right-0 w-12 h-12 bg-orange-500/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4 py-2.5 border-b border-slate-50 dark:border-slate-800 mb-2">
          Product Categories
        </h2>
        <nav className="space-y-0.5">
          <button
            onClick={() => selectCategory('All')}
            className={`w-full group flex items-center justify-between px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-tight transition-all cursor-pointer ${
              activeCategory === 'All'
                ? 'bg-orange-50 dark:bg-orange-500/10 text-[#f68b1e]'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-orange-500/10 group-hover:bg-orange-500/20 transition-colors">
                <Percent className="h-3.5 w-3.5 text-orange-600" />
              </div>
              <span>Exclusive Deals</span>
            </div>
            <ChevronRight className={`h-3 w-3 opacity-30 group-hover:opacity-100 transition-opacity ${activeCategory === 'All' ? 'opacity-100' : ''}`} />
          </button>

          {CATEGORY_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => selectCategory(item.name)}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === item.name
                    ? 'bg-orange-50 text-[#f68b1e]'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <IconComponent className={`h-3.5 w-3.5 ${item.color}`} />
                  <span>{item.name}</span>
                </div>
                <ChevronRight className="h-3 w-3 opacity-40 group-hover:opacity-100" />
              </button>
            );
          })}
        </nav>
      </div>

      {/* High-Impact Center Carousel */}
      <div className="lg:col-span-2 relative h-[360px] rounded-md overflow-hidden shadow-sm group">
        {CAROUSEL_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 bg-gradient-to-r ${
              slide.bgGradient
            } text-white flex flex-col justify-center p-8 sm:p-12 transition-all duration-700 ease-in-out ${
              index === currentSlide
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-95 pointer-events-none'
            }`}
          >
            <div className="max-w-md space-y-4">
              <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider">
                Hot Deal
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {slide.title}
              </h1>
              <p className="text-sm sm:text-base text-orange-50/90 font-medium">
                {slide.subtitle}
              </p>
              <p className="text-xs text-amber-200/90 font-semibold italic">
                {slide.tagline}
              </p>
              <div className="pt-2">
                <button 
                  onClick={() => selectCategory(slide.categoryLink)}
                  className="px-6 py-3 bg-white hover:bg-orange-50 text-[#f68b1e] rounded-lg font-bold text-sm shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  {slide.buttonText}
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Dot Indicators */}
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {CAROUSEL_SLIDES.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                index === currentSlide ? 'bg-white w-6' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right Side Jumia Feature Promo Cards */}
      <div className="lg:col-span-1 flex flex-col gap-3">
        <div className="flex-1 bg-white rounded-md border border-gray-200 p-3 shadow-none flex items-start gap-2.5">
          <div className="bg-orange-100 text-[#f68b1e] p-2 rounded">
            <Truck className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-tight leading-none mb-1">Swift Delivery</h3>
            <p className="text-[11px] text-gray-500 leading-snug">
              Express shipping across Nigeria. Fully tracked dispatch directly to your doorstep.
            </p>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-md border border-gray-200 p-3 shadow-none flex items-start gap-2.5">
          <div className="bg-blue-50 text-[#0066cc] p-2 rounded">
            <ShieldCheck className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-tight leading-none mb-1">Secure Payments</h3>
            <p className="text-[11px] text-gray-500 leading-snug">
              JumiaPay verified transactions. Fully protected bank transfers, card options, or robust pay-on-delivery.
            </p>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-md border border-gray-200 p-3 shadow-none flex items-start gap-2.5">
          <div className="bg-[#e6f4ea] text-[#137333] p-2 rounded">
            <CheckCircle className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-tight leading-none mb-1">Authentic Vendors</h3>
            <p className="text-[11px] text-gray-500 leading-snug">
              100% replacement guarantee if items fail description guidelines. Verified seller checks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
