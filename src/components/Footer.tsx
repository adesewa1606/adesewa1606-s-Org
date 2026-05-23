/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Mail, 
  Facebook, 
  Instagram, 
  Twitter, 
  Youtube, 
  Globe, 
  ShieldCheck, 
  Truck, 
  RotateCcw,
  Headphones,
  CheckCircle2
} from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubscribed(true);
    setEmail('');
    setTimeout(() => {
      setIsSubscribed(false);
    }, 4000);
  };

  return (
    <footer className="bg-[#282828] text-white border-t border-gray-800" id="jumia-marketplace-footer">
      
      {/* Top Value Propositions */}
      <div className="bg-[#3a3a3a] border-b border-gray-700 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4 text-xs">
            <span className="p-2.5 bg-orange-500 rounded-full text-white shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-bold text-gray-100 uppercase tracking-wider">Secure Escrow & Returns</h4>
              <p className="text-gray-400 mt-1">Verified buyer protection and hassle-free returns back within 7 days.</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 text-xs">
            <span className="p-2.5 bg-orange-500 rounded-full text-white shrink-0">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-bold text-gray-100 uppercase tracking-wider">Fast Shipping Network</h4>
              <p className="text-gray-400 mt-1">Express delivery options in Abuja, Lagos, Port Harcourt, and more.</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 text-xs">
            <span className="p-2.5 bg-orange-500 rounded-full text-white shrink-0">
              <RotateCcw className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-bold text-gray-100 uppercase tracking-wider">Escrow Trade Safety</h4>
              <p className="text-gray-400 mt-1">Payment is safely held in escrow and only released when order is verified.</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 text-xs">
            <span className="p-2.5 bg-orange-500 rounded-full text-white shrink-0">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <h4 className="font-bold text-gray-100 uppercase tracking-wider">24/7 Support Hotline</h4>
              <p className="text-gray-400 mt-1">Get immediate resolution for any dispatch or payment enquiries.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Banner: Branding & Newsletter Signup */}
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 sm:p-12 items-center border-b border-gray-800">
        <div className="space-y-2">
          <div className="text-[#f68b1e] font-black text-3xl tracking-tighter">JUMIA</div>
          <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
            Africa's leading destination for trusted sellers, direct brand shops, and secure physical door step logistics. Join million of users shopping securely today.
          </p>
        </div>

        <div className="lg:col-span-2 bg-[#1c1c1c] p-6 rounded-lg border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-sm font-extrabold uppercase tracking-widest text-[#f68b1e]">New to Jumia?</h4>
            <p className="text-xs text-gray-400">Subscribe to our newsletter to get updates on daily flash sales, coupon deals, and clearance events!</p>
          </div>
          
          <form onSubmit={handleSubscribe} className="relative flex w-full md:w-auto max-w-md gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-gray-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                placeholder="Enter E-mail Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#2a2a2a] text-white border border-gray-700 rounded px-3 py-2 pl-9 pr-4 text-xs outline-none focus:border-[#f68b1e] transition-colors"
              />
            </div>
            <button
              type="submit"
              className="bg-[#f68b1e] hover:bg-[#e07b16] text-white text-xs font-black uppercase px-5 py-2.5 rounded shadow transition-all active:scale-95 shrink-0"
            >
              Subscribe
            </button>
            {isSubscribed && (
              <div className="absolute top-12 left-0 right-0 bg-[#313133] border border-green-500 text-green-400 rounded p-2 text-[10px] font-bold text-center flex items-center justify-center gap-1.5 animate-fadeIn">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Subscribed! Check your mailbox for dynamic coupons.</span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Main Footer Links Columns */}
      <div className="max-w-[1440px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-8 sm:px-12 py-10">
        
        {/* Column 1 */}
        <div className="space-y-3">
          <h5 className="text-[11px] font-extrabold uppercase tracking-widest text-[#f68b1e]">Let Us Help You</h5>
          <ul className="space-y-2 text-xs text-gray-400 font-medium">
            <li className="hover:text-white cursor-pointer transition-colors">Help Center / Support Hub</li>
            <li className="hover:text-white cursor-pointer transition-colors">Contact Us / Support Helpline</li>
            <li className="hover:text-white cursor-pointer transition-colors">How to Shop on Jumia Marketplace</li>
            <li className="hover:text-white cursor-pointer transition-colors">Shipping Cities & Delivery Schedules</li>
            <li className="hover:text-white cursor-pointer transition-colors">Dispute Resolution Policy</li>
            <li className="hover:text-white cursor-pointer transition-colors">Returnable Items & Refund Terms</li>
          </ul>
        </div>

        {/* Column 2 */}
        <div className="space-y-3">
          <h5 className="text-[11px] font-extrabold uppercase tracking-widest text-[#f68b1e]">About Jumia</h5>
          <ul className="space-y-2 text-xs text-gray-400 font-medium">
            <li className="hover:text-white cursor-pointer transition-colors">Corporate Profile & History</li>
            <li className="hover:text-white cursor-pointer transition-colors">Career Opportunities (Join Us)</li>
            <li className="hover:text-white cursor-pointer transition-colors">Jumia Express Fulfilment</li>
            <li className="hover:text-white cursor-pointer transition-colors">Intellectual Property Rights Policy</li>
            <li className="hover:text-white cursor-pointer transition-colors">Terms of Use & Site Policies</li>
            <li className="hover:text-white cursor-pointer transition-colors">Privacy Notice & Cookies</li>
          </ul>
        </div>

        {/* Column 3 */}
        <div className="space-y-3">
          <h5 className="text-[11px] font-extrabold uppercase tracking-widest text-[#f68b1e]">Make Money with Jumia</h5>
          <ul className="space-y-2 text-xs text-gray-400 font-medium">
            <li className="hover:text-white cursor-pointer transition-colors">Sell on Jumia (Become a Vendor)</li>
            <li className="hover:text-white cursor-pointer transition-colors">Join our Independent Logistics Partner Network</li>
            <li className="hover:text-white cursor-pointer transition-colors">Become a Jumia Sales Consultant (J-Force)</li>
            <li className="hover:text-white cursor-pointer transition-colors">Promote Products as an Affiliate Marketer</li>
            <li className="hover:text-white cursor-pointer transition-colors">Join Jumia Service Providers Scheme</li>
          </ul>
        </div>

        {/* Column 4 */}
        <div className="space-y-4">
          <h5 className="text-[11px] font-extrabold uppercase tracking-widest text-[#f68b1e]">Active Territories</h5>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 font-medium">
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Algeria</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Egypt</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Ghana</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Ivory Coast</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Kenya</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Morocco</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Senegal</span>
            <span className="hover:text-white cursor-pointer flex items-center gap-1"><Globe className="h-3 w-3 text-gray-500" /> Tunisia</span>
          </div>

          <div className="pt-4 border-t border-gray-800 space-y-2">
            <h6 className="text-[10px] uppercase font-bold text-gray-300">Join Us On Social</h6>
            <div className="flex gap-3 text-gray-400">
              <span className="p-1.5 bg-[#3a3a3a] hover:bg-[#f68b1e] hover:text-white text-gray-300 rounded-full cursor-pointer transition-all"><Facebook className="h-4 w-4" /></span>
              <span className="p-1.5 bg-[#3a3a3a] hover:bg-[#f68b1e] hover:text-white text-gray-300 rounded-full cursor-pointer transition-all"><Instagram className="h-4 w-4" /></span>
              <span className="p-1.5 bg-[#3a3a3a] hover:bg-[#f68b1e] hover:text-white text-gray-300 rounded-full cursor-pointer transition-all"><Twitter className="h-4 w-4" /></span>
              <span className="p-1.5 bg-[#3a3a3a] hover:bg-[#f68b1e] hover:text-white text-gray-300 rounded-full cursor-pointer transition-all"><Youtube className="h-4 w-4" /></span>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Copyright & Trust Badges */}
      <div className="bg-[#1c1c1c] border-t border-gray-800 py-6 px-4">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center text-gray-500 text-xs gap-4">
          <div className="text-center md:text-left font-medium">
            &copy; {new Date().getFullYear()} Jumia Clone E-Commerce Marketplace. Handcrafted with pristine responsive design boundaries.
          </div>
          <div className="flex gap-4 flex-wrap justify-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            <span className="hover:text-[#f68b1e] cursor-pointer transition-colors">Privacy Policy</span>
            <span>&bull;</span>
            <span className="hover:text-[#f68b1e] cursor-pointer transition-colors">Terms of Shopping</span>
            <span>&bull;</span>
            <span className="hover:text-[#f68b1e] cursor-pointer transition-colors">Security Safeguards</span>
            <span>&bull;</span>
            <span className="hover:text-[#f68b1e] cursor-pointer transition-colors">Merchant Standards</span>
          </div>
        </div>
      </div>

    </footer>
  );
}
