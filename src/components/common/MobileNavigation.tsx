import React from 'react';
import { useStore } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { Drawer } from '../ui/Drawer';
import { Home, ShoppingBag, Heart, User, Search, ShieldCheck } from 'lucide-react';

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({ isOpen, onClose }) => {
  const { cart, wishlist, setIsMiniCartOpen, setIsSearchOpen } = useStore();
  const navigate = useNavigate();
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNav = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="NOVA" position="left">
      <div className="space-y-6 py-4">
        <nav className="space-y-2" aria-label="Mobile Navigation">
          <button
            onClick={() => handleNav('/')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </button>
          <button
            onClick={() => handleNav('/shop')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Shop All</span>
          </button>
          <button
            onClick={() => { onClose(); setIsSearchOpen(true); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Search className="w-5 h-5" />
            <span>Search</span>
          </button>
          <button
            onClick={() => handleNav('/wishlist')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5" />
              <span>Wishlist</span>
            </div>
            {wishlist.length > 0 && (
              <span className="bg-[var(--text-primary)] text-[var(--bg-color)] text-xs font-bold px-2 py-0.5 rounded-full">
                {wishlist.length}
              </span>
            )}
          </button>
          <button
            onClick={() => { onClose(); setIsMiniCartOpen(true); }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5" />
              <span>Cart</span>
            </div>
            {totalCartCount > 0 && (
              <span className="bg-[var(--text-primary)] text-[var(--bg-color)] text-xs font-bold px-2 py-0.5 rounded-full">
                {totalCartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => handleNav('/account')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <User className="w-5 h-5" />
            <span>Account</span>
          </button>
          <button
            onClick={() => handleNav('/admin')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-[var(--text-secondary)] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>Admin Portal</span>
          </button>
        </nav>
      </div>
    </Drawer>
  );
};
