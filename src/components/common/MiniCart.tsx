import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingBag, ArrowRight, Plus, Minus } from 'lucide-react';
import {
  overlayBackdropVariants,
  getDrawerPanelVariants,
  AnimatedCounter,
  MOTION_SPRING,
  useMotionCapabilities
} from '../../lib/motion';

const rightDrawerVariants = getDrawerPanelVariants('right');

export const MiniCart: React.FC = () => {
  const {
    isMiniCartOpen,
    setIsMiniCartOpen,
    cart,
    removeFromCart,
    updateCartQuantity,
    cartSubtotal,
    shippingFee,
    discount,
    cartTotal
  } = useStore();
  const navigate = useNavigate();
  const { reducedMotion } = useMotionCapabilities();

  useEffect(() => {
    if (!isMiniCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMiniCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMiniCartOpen, setIsMiniCartOpen]);

  const handleCheckout = () => {
    setIsMiniCartOpen(false);
    navigate('/checkout');
  };

  const handleViewCart = () => {
    setIsMiniCartOpen(false);
    navigate('/cart');
  };

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <AnimatePresence>
      {isMiniCartOpen && (
        <motion.div
          key="minicart-backdrop"
          variants={overlayBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={() => setIsMiniCartOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            key="minicart-panel"
            variants={rightDrawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--surface-color)] h-full shadow-2xl flex flex-col border-l border-[var(--border-color)]"
          >
            {/* Header */}
            <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[var(--text-primary)]" />
                <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <span>Your Cart</span>
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    (<AnimatedCounter value={totalItems} />)
                  </span>
                </h2>
              </div>
              <button
                onClick={() => setIsMiniCartOpen(false)}
                className="p-2 text-neutral-400 hover:text-[var(--text-primary)] rounded-full transition-colors"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                  <ShoppingBag className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto" />
                  <p className="text-[var(--text-secondary)] text-sm">Your cart is empty.</p>
                  <button
                    onClick={() => { setIsMiniCartOpen(false); navigate('/shop'); }}
                    className="bg-[var(--text-primary)] text-[var(--bg-color)] px-6 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map((item) => (
                    <motion.div
                      key={item.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, x: 24, transition: { duration: 0.16 } }}
                      transition={MOTION_SPRING.panel}
                      className="flex gap-4 p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-color)]"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 object-cover rounded-lg bg-[var(--surface-color)] shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-medium text-[var(--text-primary)] truncate">{item.product.name}</h4>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-neutral-400 hover:text-red-500 transition-colors p-1 shrink-0"
                              aria-label={`Remove ${item.product.name} from cart`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          {item.selectedColor && (
                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">Color: {item.selectedColor}</p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-[var(--border-color)] rounded-lg bg-[var(--surface-color)]">
                            <button
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[var(--text-secondary)] rounded-l-lg transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-semibold text-[var(--text-primary)] tabular-nums">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[var(--text-secondary)] rounded-r-lg transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                            ₹{(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer & Actions */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-[var(--border-color)] space-y-4 bg-[var(--surface-color)]">
                <div className="space-y-1.5 text-sm tabular-nums">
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
                  <div className="flex justify-between text-base font-bold text-[var(--text-primary)] pt-2 border-t border-[var(--border-color)]">
                    <span>Total</span>
                    <span>₹{cartTotal.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleViewCart}
                    className="w-full py-3 px-4 rounded-xl border border-[var(--border-color)] text-[var(--text-primary)] text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-center"
                  >
                    View Cart
                  </button>
                  <button
                    onClick={handleCheckout}
                    className="w-full py-3 px-4 rounded-xl bg-[var(--text-primary)] text-[var(--bg-color)] text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
