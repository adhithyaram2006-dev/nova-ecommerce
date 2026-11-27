import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Check, X } from 'lucide-react';

export const CartPage: React.FC = () => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    cartSubtotal,
    shippingFee,
    discount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    cartTotal
  } = useStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponError('');
      setCouponInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10 text-neutral-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Your cart is empty.</h2>
          <p className="text-[var(--text-secondary)] text-sm">Looks like you haven't added anything to your shopping bag yet.</p>
        </div>
        <button
          onClick={() => navigate('/shop')}
          className="bg-[var(--text-primary)] text-[var(--bg-color)] px-8 py-3.5 rounded-full text-sm font-semibold hover:opacity-95 shadow-md"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <h1 className="text-3xl font-bold text-[var(--text-primary)]">Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[var(--surface-color)] rounded-2xl border border-[var(--border-color)] overflow-hidden divide-y divide-[var(--border-color)] shadow-sm">
            {cart.map((item) => (
              <div key={item.id} className="p-6 flex flex-col sm:flex-row items-center gap-6">
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-xl bg-[var(--bg-color)] shrink-0"
                />
                <div className="flex-1 space-y-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs text-[var(--text-secondary)] uppercase tracking-wider">{item.product.brand}</span>
                    {item.configuration?.summary?.resolvedSku && (
                      <span className="text-[11px] font-mono text-[var(--text-secondary)] bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded">
                        SKU: {item.configuration.summary.resolvedSku}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.product.name}</h3>
                  {item.configuration?.summary?.items && item.configuration.summary.items.length > 0 ? (
                    <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
                      {item.configuration.summary.items.map((cfgItem) => (
                        <span
                          key={cfgItem.groupId}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[var(--text-secondary)] border border-[var(--border-color)]"
                        >
                          <strong className="text-[var(--text-primary)]">{cfgItem.groupName}:</strong> {cfgItem.displayValue}
                        </span>
                      ))}
                    </div>
                  ) : (
                    item.selectedColor && (
                      <p className="text-xs text-[var(--text-secondary)]">Color: {item.selectedColor}</p>
                    )
                  )}
                  <p className="text-sm font-bold text-[var(--text-primary)] sm:hidden mt-2">
                    ₹{item.price.toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  {/* Quantity selector */}
                  <div className="flex items-center border border-[var(--border-color)] rounded-xl bg-[var(--surface-color)]">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[var(--text-secondary)] rounded-l-xl"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold text-[var(--text-primary)]">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[var(--text-secondary)] rounded-r-xl"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="hidden sm:block text-right w-28">
                    <span className="text-base font-bold text-[var(--text-primary)]">
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-neutral-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              onClick={() => navigate('/shop')}
              className="text-sm font-medium text-[var(--text-primary)] hover:underline"
            >
              ← Continue Shopping
            </button>
          </div>
        </div>

        {/* Order Summary & Promo Code */}
        <div className="space-y-6">
          <div className="bg-[var(--surface-color)] rounded-2xl border border-[var(--border-color)] p-6 space-y-6 shadow-sm">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Order Summary</h3>

            {/* Promo Code Box */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">Have a promo code?</label>
              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="e.g. NOVA500"
                    className="flex-1 bg-[var(--bg-color)] border border-[var(--border-color)] rounded-xl px-3 py-2.5 text-sm uppercase text-[var(--text-primary)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[var(--text-primary)] text-[var(--bg-color)] px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-95"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 p-3 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">{appliedCoupon.code} applied</span>
                  </div>
                  <button onClick={removeCoupon} className="text-neutral-400 hover:text-red-500 p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              {couponError && <p className="text-xs text-red-600 font-medium">{couponError}</p>}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[var(--border-color)] text-sm">
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Subtotal</span>
                <span>₹{cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount</span>
                  <span>-₹{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-[var(--text-primary)] pt-3 border-t border-[var(--border-color)]">
                <span>Total</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 rounded-xl bg-[var(--text-primary)] text-[var(--bg-color)] font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
