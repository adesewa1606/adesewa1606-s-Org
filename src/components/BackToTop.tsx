/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollPercentage, setScrollPercentage] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Show/hide button based on scroll distance
      const scrollY = window.scrollY;
      if (scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }

      // Calculate scroll progress percentage (0 to 100)
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const percentage = (scrollY / scrollHeight) * 100;
        setScrollPercentage(Math.min(100, Math.max(0, percentage)));
      } else {
        setScrollPercentage(0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Trigger immediately on mount to establish state
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // SVG calculations for the circular progress slider
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollPercentage / 100) * circumference;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="fixed bottom-24 right-5 sm:bottom-8 sm:right-8 z-50 flex flex-col items-center gap-1"
        >
          {/* Circular Scroll Progress Slider */}
          <button
            type="button"
            onClick={scrollToTop}
            className="relative h-12 w-12 rounded-full bg-white shadow-2xl border border-gray-100 flex items-center justify-center cursor-pointer select-none group transition-all duration-250 focus:outline-none"
            aria-label="Back to top"
          >
            {/* SVG Progress Circle wrapper */}
            <svg className="absolute -rotate-90 w-full h-full p-0.5 inset-0 pointer-events-none select-none">
              <circle
                cx="24"
                cy="24"
                r={radius}
                className="stroke-gray-100 fill-none"
                strokeWidth="2.5"
              />
              <motion.circle
                cx="24"
                cy="24"
                r={radius}
                className="stroke-[#f68b1e] fill-none"
                strokeWidth="2.5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transition={{ duration: 0.05, ease: 'easeOut' }}
              />
            </svg>

            {/* Pulsing Arrow icon */}
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ repeat: Infinity, repeatType: "reverse", duration: 0.6 }}
              className="text-gray-700 group-hover:text-[#f68b1e] transition-colors"
            >
              <ArrowUp className="h-5 w-5 stroke-[2.5]" />
            </motion.div>

            {/* Hover Tooltip display */}
            <div className="absolute right-14 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 group-focus:opacity-100 pointer-events-none transition-all duration-200 translate-x-2 group-hover:translate-x-0 shadow-lg border border-slate-800 whitespace-nowrap">
              Back To Top
              <span className="ml-1 text-[#f68b1e] font-black">{Math.round(scrollPercentage)}%</span>
            </div>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
