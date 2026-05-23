/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Clock, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle 
} from 'lucide-react';
import { OrderStatus } from '../types';

interface OrderStatusTrackingProps {
  status: OrderStatus;
}

const steps: { key: OrderStatus; label: string; icon: any; description: string }[] = [
  { 
    key: 'pending', 
    label: 'Order Placed', 
    icon: Clock, 
    description: 'We have received your order and it is awaiting verification.' 
  },
  { 
    key: 'processing', 
    label: 'Processing', 
    icon: Package, 
    description: 'The vendor is preparing your package for shipment.' 
  },
  { 
    key: 'shipped', 
    label: 'Shipped', 
    icon: Truck, 
    description: 'Your package is with our logistics partner and on its way.' 
  },
  { 
    key: 'delivered', 
    label: 'Delivered', 
    icon: CheckCircle, 
    description: 'The package has been successfully delivered to your destination.' 
  }
];

export default function OrderStatusTracking({ status }: OrderStatusTrackingProps) {
  if (status === 'cancelled') {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
        <XCircle className="h-12 w-12 text-red-500 animate-pulse" />
        <div className="space-y-1">
          <h3 className="text-sm font-black text-red-900 dark:text-red-400 uppercase tracking-widest">Order Cancelled</h3>
          <p className="text-xs text-red-700 dark:text-red-500/70 font-medium max-w-xs">
            This order has been cancelled and is no longer being processed by the vendor.
          </p>
        </div>
      </div>
    );
  }

  const currentStepIndex = steps.findIndex(step => step.key === status);

  return (
    <div className="py-8 px-4 sm:px-8">
      <div className="relative">
        {/* Progress Line Background */}
        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-100 dark:bg-slate-800" />
        
        {/* Dynamic Progress Line */}
        <div 
          className="absolute top-5 left-0 h-0.5 bg-[#f68b1e] transition-all duration-1000 ease-in-out"
          style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
        />

        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <div key={step.key} className="flex flex-col items-center group relative">
                {/* Step Node */}
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 z-10 border-4 ${
                    isCompleted 
                      ? 'bg-[#f68b1e] border-white dark:border-slate-900 shadow-lg shadow-orange-100 dark:shadow-none' 
                      : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 text-gray-300'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isCompleted ? 'text-white' : 'text-gray-300'}`} />
                </div>

                {/* Step Labels */}
                <div className="mt-4 text-center">
                  <p className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${
                    isCompleted ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </p>
                  
                  {isCurrent && (
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 w-48 mt-2 p-3 bg-slate-900 text-white rounded-xl text-[9px] font-bold leading-relaxed shadow-xl animate-in fade-in slide-in-from-top-2 duration-300 z-20">
                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45" />
                      {step.description}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
