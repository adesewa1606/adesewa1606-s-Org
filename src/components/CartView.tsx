/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingCart, 
  Trash2, 
  MapPin, 
  CreditCard, 
  CheckCircle,
  Truck,
  ArrowRight,
  ShieldAlert,
  Inbox
} from 'lucide-react';
import { CartItem, Product, Order } from '../types';
import { useToast } from './Toast';

interface CartViewProps {
  cart: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (shippingInfo: any, paymentMethod: any) => Promise<Order>;
  onClose: () => void;
  shopperName: string;
  shopperPhone: string;
  shopperAddress: string;
}

export default function CartView({
  cart,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onClose,
  shopperName,
  shopperPhone,
  shopperAddress,
}: CartViewProps) {
  const { showToast } = useToast();
  const [step, setStep] = useState<'cart' | 'shipping' | 'payment_processing' | 'complete'>('cart');
  const [shippingName, setShippingName] = useState(shopperName || '');
  const [shippingPhone, setShippingPhone] = useState(shopperPhone || '');
  const [shippingAddress, setShippingAddress] = useState(shopperAddress || '');
  const [shippingCity, setShippingCity] = useState('Ikeja');
  const [shippingState, setShippingState] = useState('Lagos');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash_on_delivery' | 'cash'>('card');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const shippingCharge = subtotal > 15000 ? 0 : 2500; // Jumia delivery promo
  const totalAmount = subtotal + shippingCharge;

  const formatNaira = (amount: number) => {
    return '₦' + amount.toLocaleString('en-US');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingName || !shippingPhone || !shippingAddress) {
      showToast('Please fill out all mandatory shipping details.', 'warning');
      return;
    }

    setIsSubmitting(true);

    // Simulate Payment Gateway Interaction
    if (paymentMethod === 'card' || paymentMethod === 'cash') {
      setStep('payment_processing');
      await new Promise(resolve => setTimeout(resolve, 3500)); // Simulate gateway latency
    }

    try {
      const order = await onPlaceOrder(
        {
          name: shippingName,
          phone: shippingPhone,
          address: shippingAddress,
          city: shippingCity,
          state: shippingState,
        },
        paymentMethod
      );
      setPlacedOrder(order);
      setStep('complete');
      showToast('Transaction success! Your order is being processed.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Checkout failed. Please inspect your connection state.', 'error');
      if (paymentMethod === 'card' || paymentMethod === 'cash') {
        setStep('shipping');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const NIGERIA_STATES = ['Lagos', 'FCT Abuja', 'Rivers', 'Oyo', 'Enugu', 'Kano', 'Kaduna'];
  const NIGERIA_CITIES_MAP: Record<string, string[]> = {
    'Lagos': ['Ikeja', 'Lekki', 'Surulere', 'Victoria Island', 'Yaba', 'Festac'],
    'FCT Abuja': ['Maitama', 'Garki', 'Wuse 2', 'Asokoro', 'Gwarinpa'],
    'Rivers': ['Port Harcourt Phase 1', 'GRA Phase II', 'Eleme', 'Choba'],
    'Oyo': ['Ibadan Central', 'Bodija', 'Ring Road'],
    'Enugu': ['Independence Layout', 'Achara Layout', 'Uwani'],
    'Kano': ['Fagge', 'Nassarawa', 'Tarauni'],
    'Kaduna': ['Barnawa', 'Tudun Wada', 'Anguwan Rimi']
  };

  const cities = NIGERIA_CITIES_MAP[shippingState] || ['Central District'];

  if (step === 'payment_processing') {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-12 text-center max-w-xl mx-auto shadow-xl space-y-8 animate-in fade-in zoom-in-95 duration-300">
        <div className="relative h-24 w-24 mx-auto">
          <div className="absolute inset-0 border-4 border-orange-100 rounded-full" />
          <div className="absolute inset-0 border-4 border-[#f68b1e] border-t-transparent rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldAlert className="h-10 w-10 text-[#f68b1e]" />
          </div>
        </div>
        
        <div className="space-y-3">
          <h2 className="text-2xl font-black text-gray-905">Authenticating Transaction</h2>
          <p className="text-gray-500 font-medium max-w-sm mx-auto text-sm leading-relaxed">
            Please do not close this tab. We are verifying your {paymentMethod === 'card' ? 'Secure Card PIN' : 'Bank Transfer Settlement'} with the Interswitch Gateway...
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            <span>Gateway Signal</span>
            <span className="text-emerald-500">Active</span>
          </div>
          <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
             <motion.div 
               initial={{ width: '0%' }}
               animate={{ width: '100%' }}
               transition={{ duration: 3, ease: 'easeInOut' }}
               className="h-full bg-emerald-500"
             />
          </div>
        </div>
      </div>
    );
  }

  if (step === 'complete' && placedOrder) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-8 text-center max-w-xl mx-auto shadow-md space-y-6">
        <div className="h-20 w-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <span className="text-[10px] text-green-600 font-extrabold tracking-widest bg-green-50 px-2.5 py-1 rounded-full uppercase">
            Order Securely Placed!
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-800">
            Thank you for shopping on Jumia!
          </h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Your custom multi-vendor order was saved with serial ID{' '}
            <code className="bg-gray-100 px-1.5 py-0.5 rounded text-red-600 font-bold">{placedOrder.id}</code>.
            We have notified our official vendors to dispatch your items swiftly.
          </p>
        </div>

        {/* Order Details Preview */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 text-left text-xs space-y-2">
          <div className="flex justify-between font-bold border-b pb-1.5 mb-1.5 text-gray-700">
            <span>Shipping Destination</span>
            <span>Total Transacted</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <div>
              <p className="font-extrabold">{placedOrder.shippingAddress.name}</p>
              <p>{placedOrder.shippingAddress.address}</p>
              <p>{placedOrder.shippingAddress.city}, {placedOrder.shippingAddress.state}</p>
            </div>
            <p className="text-sm font-black text-[#f68b1e]">{formatNaira(placedOrder.totalAmount)}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="px-6 py-2.5 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-sm rounded-lg shadow-md transition-transform active:scale-95 cursor-pointer"
        >
          Return to Marketplace Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Checkout step line */}
      <div className="flex items-center gap-3 font-semibold pb-2 border-b">
        <span 
          onClick={() => setStep('cart')}
          className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            step === 'cart' ? 'bg-[#f68b1e] text-white shadow' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          1. Shopping Cart List
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-gray-400" />
        <span 
          onClick={() => cart.length > 0 && setStep('shipping')}
          className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            step === 'shipping' ? 'bg-[#f68b1e] text-white shadow' : 'bg-gray-50 text-gray-400'
          }`}
        >
          2. Shipping & Secure Payments
        </span>
      </div>

      {step === 'cart' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Cart list section */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-base font-black text-gray-800 uppercase tracking-wider flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#f68b1e]" />
              <span>Shopping Basket ({cart.length} item{cart.length !== 1 && 's'})</span>
            </h2>

            {cart.length > 0 ? (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div 
                    key={item.product.id}
                    className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex items-center gap-4 hover:border-orange-100 transition-all justify-between"
                  >
                    <div className="w-16 h-16 bg-gray-50 rounded-lg shrink-0 flex items-center justify-center p-2 border">
                      <img src={item.product.image} alt={item.product.title} referrerPolicy="no-referrer" className="max-h-full object-contain" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="font-extrabold text-gray-800 text-sm line-clamp-1">
                        {item.product.title}
                      </h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Brand: {item.product.brand} | Seller: {item.product.vendorName}
                      </p>
                      
                      {/* Price per item */}
                      <span className="text-[#f68b1e] font-black text-sm">
                        {formatNaira(item.product.price)}
                      </span>
                    </div>

                    {/* Quantity Selector controls */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden bg-gray-50 h-8 w-20">
                        <button
                          onClick={() => onUpdateQty(item.product.id, Math.max(1, item.quantity - 1))}
                          className="flex-1 font-extrabold text-[#f68b1e] hover:bg-gray-100 h-full cursor-pointer select-none transition-colors border-r text-xs"
                        >
                          -
                        </button>
                        <span className="flex-1 text-center font-bold text-xs text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.product.id, Math.min(item.product.stock, item.quantity + 1))}
                          className="flex-1 font-extrabold text-[#f68b1e] hover:bg-gray-100 h-full cursor-pointer select-none transition-colors border-l text-xs"
                        >
                          +
                        </button>
                      </div>

                      {/* Remove item */}
                      <button
                        onClick={() => onRemoveItem(item.product.id)}
                        className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
                        title="Delete product item"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 p-12 text-center shadow-sm space-y-4 flex flex-col items-center">
                <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center shadow-inner text-gray-400">
                  <Inbox className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-800 text-sm">Your basket is empty</h3>
                  <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">
                    Ready to discover amazing mult-vendor discounts? Start filling your basket today!
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Start Shopping Now
                </button>
              </div>
            )}
          </div>

          {/* Cart calculations summary column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4 sticky top-28">
              <h3 className="font-black text-gray-800 text-xs uppercase tracking-wider pb-3 border-b">
                Cart Total Summary
              </h3>

              <div className="space-y-2 text-xs text-gray-500 font-semibold">
                <div className="flex justify-between">
                  <span>Cart Items Value</span>
                  <span className="text-gray-950 font-extrabold">{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Shipping Cost</span>
                  {subtotal > 15000 ? (
                    <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded font-black text-[10px] uppercase">
                      FREE DELIVERY
                    </span>
                  ) : (
                    <span className="text-gray-950 font-extrabold">{formatNaira(shippingCharge)}</span>
                  )}
                </div>
                {subtotal <= 15000 && (
                  <p className="text-[10px] text-orange-600 font-bold bg-orange-50 p-2 rounded leading-tight">
                    💡 Hint: Add items worth <b>{formatNaira(15000 - subtotal)}</b> more to qualify for FREE SHIPPING!
                  </p>
                )}
              </div>

              <hr className="border-gray-100" />

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-bold text-gray-800">Final Total :</span>
                <span className="text-xl font-black text-[#f68b1e]">
                  {formatNaira(totalAmount)}
                </span>
              </div>

              {cart.length > 0 ? (
                <button
                  onClick={() => setStep('shipping')}
                  className="w-full py-3 bg-[#f68b1e] hover:bg-orange-600 text-white font-black text-xs rounded-lg flex items-center justify-center gap-2 shadow-md shadow-orange-100 transition-transform active:scale-[0.98] cursor-pointer uppercase"
                >
                  <span>Proceed to Shipping Delivery</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  disabled
                  className="w-full py-3 bg-gray-100 text-gray-400 font-black text-xs rounded-lg cursor-not-allowed uppercase"
                >
                  Cart is Empty
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Shipping Details step screen */
        <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Shipping forms input column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-6">
              <div className="flex items-center gap-2 border-b pb-3">
                <MapPin className="h-5 w-5 text-[#f68b1e]" />
                <h3 className="font-extrabold text-base text-gray-800">
                  Recipient Logistics & Delivery details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-wide">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Recipient name"
                    value={shippingName}
                    onChange={(e) => setShippingName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#f68b1e]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-wide">
                    Active Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 08031234567"
                    value={shippingPhone}
                    onChange={(e) => setShippingPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#f68b1e]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-wide">
                    Street Shipping Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="House number, apartment name, street designation..."
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#f68b1e] resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-wide">
                    State *
                  </label>
                  <select
                    value={shippingState}
                    onChange={(e) => {
                      const selected = e.target.value;
                      setShippingState(selected);
                      setShippingCity(NIGERIA_CITIES_MAP[selected]?.[0] || '');
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#f68b1e] cursor-pointer"
                  >
                    {NIGERIA_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-wide">
                    City / Local Area *
                  </label>
                  <select
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#f68b1e] cursor-pointer"
                  >
                    {cities.map((ct) => (
                      <option key={ct} value={ct}>{ct}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Payment Method Selector card */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b pb-3">
                <CreditCard className="h-5 w-5 text-green-600" />
                <h3 className="font-extrabold text-base text-gray-800">
                  Select Secured Payment Gateway
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                
                {/* Instant Card secure interface */}
                <label
                  className={`flex flex-col p-4 border-2 rounded-2xl cursor-pointer select-none transition-all justify-between h-full group ${
                    paymentMethod === 'card'
                      ? 'border-[#f68b1e] bg-orange-50/20 shadow-[0_8px_20px_-6px_rgba(246,139,30,0.2)]'
                      : 'border-gray-150 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-gray-800 uppercase tracking-wider">Debit Card</span>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-[#f68b1e] h-4 w-4"
                    />
                  </div>
                  <div className="mt-3">
                    <p className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest mb-1">
                      Gateway: Interswitch
                    </p>
                    <p className="text-[10px] text-gray-500 font-bold leading-tight">
                      Mastercard, Visa, and Verve supported via secured bank portals.
                    </p>
                  </div>
                </label>

                {/* Cash payment option */}
                <label
                  className={`flex flex-col p-4 border-2 rounded-2xl cursor-pointer select-none transition-all justify-between h-full group ${
                    paymentMethod === 'cash'
                      ? 'border-[#f68b1e] bg-orange-50/20 shadow-[0_8px_20px_-6px_rgba(246,139,30,0.2)]'
                      : 'border-gray-150 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-gray-800 uppercase tracking-wider">Cash payment</span>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                      className="accent-[#f68b1e] h-4 w-4"
                    />
                  </div>
                  <div className="mt-3">
                    <p className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest mb-1">
                      Gateway: Direct Deposit
                    </p>
                    <p className="text-[10px] text-gray-500 font-bold leading-tight">
                      Transfer or deposit cash into our verified corporate liquidation accounts.
                    </p>
                  </div>
                </label>

                {/* Cash on delivery */}
                <label
                  className={`flex flex-col p-4 border-2 rounded-2xl cursor-pointer select-none transition-all justify-between h-full group ${
                    paymentMethod === 'cash_on_delivery'
                      ? 'border-[#f68b1e] bg-orange-50/20 shadow-[0_8px_20px_-6px_rgba(246,139,30,0.2)]'
                      : 'border-gray-150 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-gray-800 uppercase tracking-wider">Cash on Delivery</span>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cash_on_delivery'}
                      onChange={() => setPaymentMethod('cash_on_delivery')}
                      className="accent-[#f68b1e] h-4 w-4"
                    />
                  </div>
                  <div className="mt-3">
                    <p className="text-[9px] text-gray-400 font-extrabold uppercase tracking-widest mb-1">
                      Gateway: Logistics Agent
                    </p>
                    <p className="text-[10px] text-gray-500 font-bold leading-tight">
                      Hand over cash to the courier agent only upon successful parcel appraisal.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Checkout Final Total column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4 sticky top-28">
              <h3 className="font-black text-gray-800 text-xs uppercase tracking-wider pb-3 border-b">
                Order Value Calculation
              </h3>

              <div className="space-y-2 text-xs text-gray-500 font-semibold">
                <div className="flex justify-between">
                  <span>Shopper Items subtotal</span>
                  <span className="text-gray-950 font-black">{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Jumia Logistics Fee</span>
                  <span>{shippingCharge > 0 ? formatNaira(shippingCharge) : 'FREE'}</span>
                </div>
              </div>

              <hr className="border-gray-100" />

              <div className="flex justify-between items-baseline pb-1">
                <span className="text-sm font-bold text-gray-800">Grand Total :</span>
                <span className="text-xl font-black text-[#f68b1e]">
                  {formatNaira(totalAmount)}
                </span>
              </div>

              {/* Secure Transaction badge */}
              <div className="bg-gray-50 p-3 rounded-lg border border-orange-50/50 flex items-start gap-2 text-[10px] text-gray-500 font-semibold">
                <ShieldAlert className="h-4 w-4 text-[#f68b1e] shrink-0 mt-0.5" />
                <span>
                  Our Zero-Trust Multi-Vendor protocol keeps payment capital locked in customer escrow until final order delivery verification.
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#f68b1e] hover:bg-orange-600 text-white font-black text-xs rounded-lg flex items-center justify-center gap-2 shadow-md shadow-orange-100 transition-all active:scale-[0.98] cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Processing Eskrow Escort...</span>
                ) : (
                  <span>Confirm Checkout & Place Order</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-full py-2 bg-none hover:bg-gray-50 text-xs font-bold text-gray-600 rounded-md transition-colors cursor-pointer text-center"
              >
                Return to Basket revision
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
