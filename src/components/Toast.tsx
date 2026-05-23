/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertTriangle, X, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  productImage?: string;
  productTitle?: string;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, extra?: Partial<Pick<ToastItem, 'productImage' | 'productTitle'>>) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((
    message: string, 
    type: ToastType = 'info', 
    extra?: Partial<Pick<ToastItem, 'productImage' | 'productTitle'>>
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, ...extra }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </ToastContext.Provider>
  );
}

interface ToastProps {
  toast: ToastItem;
  onClose: (id: string) => void;
  key?: string;
}

function ToastComponent({ toast, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 4500); // Auto-dismiss after 4.5 seconds

    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const getStyle = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-white border-l-4 border-emerald-500',
          icon: <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />,
          progressBg: 'bg-emerald-500',
        };
      case 'error':
        return {
          bg: 'bg-white border-l-4 border-red-500',
          icon: <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />,
          progressBg: 'bg-red-500',
        };
      case 'warning':
        return {
          bg: 'bg-white border-l-4 border-amber-500',
          icon: <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />,
          progressBg: 'bg-amber-500',
        };
      case 'info':
      default:
        return {
          bg: 'bg-white border-l-4 border-[#f68b1e]',
          icon: <Info className="h-5 w-5 text-[#f68b1e] shrink-0" />,
          progressBg: 'bg-[#f68b1e]',
        };
    }
  };

  const currentStyle = getStyle();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      style={{ originX: 0.5, originY: 0 }}
      className={`w-full max-w-sm overflow-hidden rounded-xl shadow-[0_12px_40px_-8px_rgba(0,0,0,0.12)] border border-gray-100/80 ${currentStyle.bg} p-4 flex flex-col relative`}
    >
      <div className="flex items-start gap-3">
        {currentStyle.icon}
        <div className="flex-1 min-w-0 pr-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest leading-none mb-1">
            {toast.type === 'success' ? 'Verification Success' : toast.type === 'error' ? 'Gateway Failure' : 'Market Notification'}
          </p>
          <p className="text-[12px] font-bold text-gray-800 leading-relaxed pr-2">
            {toast.message}
          </p>

          {/* Embedded Product Metadata for Rich Added-to-Cart Feedback */}
          {toast.productImage && (
            <div className="flex items-center gap-2.5 mt-2 p-1.5 bg-slate-50 border border-slate-100 rounded-lg animate-in fade-in zoom-in-95 duration-200">
              <img
                src={toast.productImage}
                alt=""
                referrerPolicy="no-referrer"
                className="h-9 w-9 object-contain bg-white rounded border border-gray-150 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black text-gray-800 truncate leading-tight">
                  {toast.productTitle || 'Product Catalog'}
                </p>
                <span className="text-[9px] font-extrabold text-[#f68b1e] uppercase tracking-wider">
                  Added to Cart Basket
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Manual Closure trigger */}
        <button
          onClick={() => onClose(toast.id)}
          className="absolute top-3.5 right-3.5 p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-slate-50 transition-colors cursor-pointer"
          aria-label="Dismiss toast"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Elegant loading progress indicator line */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-100">
        <motion.div
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: 4.5, ease: 'linear' }}
          className={`h-full ${currentStyle.progressBg}`}
        />
      </div>
    </motion.div>
  );
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onRemoveToast: (id: string) => void;
}

export function ToastContainer({ toasts, onRemoveToast }: ToastContainerProps) {
  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:top-6 sm:right-6 z-[99999] flex flex-col gap-3 w-[calc(100vw-32px)] max-w-sm pointer-events-none">
      <div className="flex flex-col gap-2 pointer-events-auto">
        <AnimatePresence mode="pop-layout">
          {toasts.map((toast) => (
            <ToastComponent key={toast.id} toast={toast} onClose={onRemoveToast} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
