import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { DesktopNavigation } from './DesktopNavigation';
import { MobileNavigation } from './MobileNavigation';
import { ThemeSwitcher } from './ThemeSwitcher';
import { SearchTrigger } from './SearchTrigger';
import { Heart, User, ShoppingBag, Menu, ShieldCheck } from 'lucide-react';
import { AnimatedCounter, MOTION_SPRING, useMotionCapabilities } from '../../lib/motion';

export const Header: React.FC = () => {
  const { cart, wishlist, setIsMiniCartOpen } = useStore();
  const navigate = useNavigate();
  const { reducedMotion } = useMotionCapabilities();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--surface-color)]/90 backdrop-blur-md border-b border-[var(--border-color)] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Left: Mobile Menu Button & Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
              aria-label="Open mobile menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <button
              onClick={() => navigate('/')}
              className="text-left group focus:outline-none"
            >
              <span className="text-2xl font-bold tracking-widest text-[var(--text-primary)] group-hover:opacity-80 transition-opacity">
                NOVA
              </span>
              <span className="hidden sm:block text-[10px] tracking-widest uppercase text-[var(--text-secondary)]">
                Technology, refined.
              </span>
            </button>

            <DesktopNavigation />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            <SearchTrigger />
            <ThemeSwitcher />

            <motion.button
              whileTap={reducedMotion ? undefined : { scale: 0.92 }}
              transition={MOTION_SPRING.tactile}
              onClick={() => navigate('/wishlist')}
              className="relative p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 transition-colors ${wishlist.length > 0 ? 'fill-[var(--text-primary)] text-[var(--text-primary)]' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--text-primary)] text-[var(--bg-color)] text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  <AnimatedCounter value={wishlist.length} />
                </span>
              )}
            </motion.button>

            <motion.button
              whileTap={reducedMotion ? undefined : { scale: 0.92 }}
              transition={MOTION_SPRING.tactile}
              onClick={() => navigate('/account')}
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              aria-label="Account"
            >
              <User className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              transition={MOTION_SPRING.tactile}
              onClick={() => setIsMiniCartOpen(true)}
              className="relative flex items-center gap-2 bg-[var(--text-primary)] text-[var(--bg-color)] px-4 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity shadow-sm"
              aria-label="Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-white/25 dark:bg-black/25 px-1.5 py-0.5 rounded-full text-xs font-bold min-w-[20px] text-center">
                <AnimatedCounter value={totalCartCount} />
              </span>
            </motion.button>

            <button
              onClick={() => navigate('/admin')}
              className="hidden xl:flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-color)] px-3 py-1.5 rounded-lg transition-colors"
              title="Open Admin Dashboard"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
    </>
  );
};
