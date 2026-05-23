/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  ShoppingCart, 
  User, 
  LogOut, 
  Store, 
  Shield, 
  ChevronDown, 
  HelpCircle,
  TrendingUp,
  PackageCheck,
  Heart,
  Sun,
  Moon
} from 'lucide-react';
import { UserProfile, CartItem } from '../types';
import { isFirebaseActive } from '../firebase';

interface HeaderProps {
  currentUser: UserProfile | null;
  onLogout: () => void;
  cart: CartItem[];
  onOpenCart: () => void;
  onSearch: (query: string) => void;
  searchQuery: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenOrders: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export default function Header({
  currentUser,
  onLogout,
  cart,
  onOpenCart,
  onSearch,
  searchQuery,
  activeTab,
  setActiveTab,
  onOpenOrders,
  wishlistCount,
  onOpenWishlist,
  isDarkMode,
  toggleDarkMode,
}: HeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 transition-colors duration-300">
      {/* Top Banner Accent */}
      <div className="bg-[#f68b1e] text-white text-[10px] py-1 px-8 flex justify-between items-center font-semibold w-full flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span>Free Delivery for orders over ₦10,000 in Lagos & Abuja</span>
          <span className="text-orange-300">|</span>
          <button 
            type="button"
            onClick={() => {
              const currentlyBypassed = localStorage.getItem('jumia_use_local_bypass') === 'true';
              if (currentlyBypassed) {
                localStorage.removeItem('jumia_use_local_bypass');
              } else {
                localStorage.setItem('jumia_use_local_bypass', 'true');
              }
              window.location.reload();
            }}
            className="bg-white/10 hover:bg-white/20 active:bg-white/30 text-white rounded px-2 py-0.5 font-bold transition-all flex items-center gap-1 cursor-pointer"
            title="Click to toggle between Cloud (Firebase) and simulated Local Storage Mode databases."
          >
            <span>DB System:</span>
            <span className={isFirebaseActive ? "text-emerald-300 font-black uppercase text-[9px]" : "text-amber-300 font-black uppercase text-[9px]"}>
              {isFirebaseActive ? "● Cloud Integration" : "● Local Simulated Sandbox"}
            </span>
          </button>
        </div>
        <div className="flex gap-4">
          <span className="hover:underline cursor-pointer">Sell on Jumia</span>
          <span className="hover:underline cursor-pointer">Help</span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="flex items-center gap-8 px-8 py-3 max-w-[1440px] mx-auto w-full justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => {
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group cursor-pointer flex items-center select-none shrink-0"
        >
          <div className="flex flex-col -space-y-1">
            <span className="text-[#f68b1e] font-[1000] text-3xl tracking-tighter uppercase font-display leading-none group-hover:scale-105 transition-transform origin-left">
              JUMIA
            </span>
            <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.4em] translate-x-0.5">
              Marketplace
            </span>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 flex max-w-2xl group">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-3 text-slate-400 group-focus-within:text-[#f68b1e] transition-colors">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search premium products, official brands and store categories..."
              value={searchQuery}
              onChange={(e) => {
                onSearch(e.target.value);
                if (activeTab !== 'home' && activeTab !== 'shop') {
                  setActiveTab('shop');
                }
              }}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-l-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-[#f68b1e] text-sm font-medium transition-all shadow-inner placeholder:text-slate-400 placeholder:font-medium"
            />
          </div>
          <button 
            onClick={() => {
              if (activeTab !== 'shop') setActiveTab('shop');
            }}
            className="bg-[#f68b1e] hover:bg-[#e07b16] text-white px-8 rounded-r-xl font-black text-[10px] shadow-lg shadow-orange-500/10 transition-all uppercase shrink-0 tracking-widest active:scale-95"
          >
            Search
          </button>
        </div>

        {/* Actions bar */}
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-all text-gray-600 dark:text-gray-300 cursor-pointer"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* User Account Menu */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-1 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-[#f68b1e] cursor-pointer"
              >
                <span className="hidden md:inline max-w-[120px] truncate">
                  Hi, {currentUser.name.split(' ')[0]}
                </span>
                <div className="h-8 w-8 rounded-full bg-orange-100 dark:bg-orange-500/20 text-[#f68b1e] flex items-center justify-center border border-orange-200 dark:border-orange-500/30 font-bold text-sm">
                  {currentUser.name[0]}
                </div>
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-[0_10px_30px_-5px_rgba(0,0,0,0.15)] py-1 border border-gray-100 dark:border-slate-800 text-sm z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-widest">Logged in as</p>
                    <p className="font-bold text-gray-800 dark:text-gray-100 truncate mt-0.5">{currentUser.email}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-orange-100 dark:bg-orange-500/20 text-[#f68b1e] text-[9px] uppercase font-black rounded-sm tracking-widest">
                      {currentUser.role} Account
                    </span>
                  </div>

                  {currentUser.role === 'shopper' && (
                    <>
                      <button
                        onClick={() => {
                          setActiveTab('home');
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-gray-700 hover:text-[#f68b1e] flex items-center gap-2"
                      >
                        <User className="h-4 w-4" /> My Marketplace Profile
                      </button>
                      <button
                        onClick={() => {
                          onOpenOrders();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-gray-700 hover:text-[#f68b1e] flex items-center gap-2"
                      >
                        <PackageCheck className="h-4 w-4" /> My Purchase History
                      </button>
                    </>
                  )}

                  {currentUser.role === 'vendor' && (
                    <button
                      onClick={() => {
                        setActiveTab('vendor_dashboard');
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-yellow-50 text-orange-800 hover:text-[#f68b1e] flex items-center gap-2 font-semibold"
                    >
                      <Store className="h-4 w-4" /> Vendor Dashboard
                    </button>
                  )}

                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => {
                        setActiveTab('admin_dashboard');
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 text-indigo-800 flex items-center gap-2 font-semibold"
                    >
                      <Shield className="h-4 w-4" /> Admin Headquarters
                    </button>
                  )}

                  <hr className="border-gray-100" />
                  <button
                    onClick={() => {
                      onLogout();
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-red-600 flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setActiveTab('login')}
              className="flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-[#f68b1e] cursor-pointer"
            >
              <User className="h-5 w-5 text-gray-500" />
              <span>Login</span>
            </button>
          )}

          {/* Wishlist with count badge */}
          {currentUser?.role !== 'vendor' && currentUser?.role !== 'admin' && (
            <button
              onClick={onOpenWishlist}
              className={`relative p-1.5 text-gray-700 dark:text-gray-300 hover:text-[#f68b1e] rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer select-none ${
                activeTab === 'wishlist' ? 'text-[#f68b1e] bg-orange-50/50' : ''
              }`}
              title="My Wishlist"
            >
              <Heart className={`h-6 w-6 ${activeTab === 'wishlist' ? 'fill-red-500 text-red-500' : ''}`} />
              <span className="hidden sm:inline text-sm font-bold">Saved</span>
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Cart with count badge */}
          {currentUser?.role !== 'vendor' && currentUser?.role !== 'admin' && (
            <button
              onClick={onOpenCart}
              className="relative p-1.5 text-gray-700 dark:text-gray-300 hover:text-[#f68b1e] rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer select-none"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="hidden sm:inline text-sm font-bold">Cart</span>
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#f68b1e] text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-black animate-bounce">
                  {cartItemsCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
