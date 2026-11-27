import React from 'react';
import { useStore } from '../../context/StoreContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, Heart, User, Search } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { cart, wishlist, setIsMiniCartOpen, setIsSearchOpen } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface-color)]/95 backdrop-blur-md border-t border-[var(--border-color)] px-4 py-2 flex items-center justify-around">
      <button
        onClick={() => navigate('/')}
        className={`flex flex-col items-center gap-1 py-1 px-3 ${location.pathname === '/' ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px]">Home</span>
      </button>

      <button
        onClick={() => navigate('/shop')}
        className={`flex flex-col items-center gap-1 py-1 px-3 ${location.pathname.startsWith('/shop') ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}
      >
        <ShoppingBag className="w-5 h-5" />
        <span className="text-[10px]">Shop</span>
      </button>

      <button
        onClick={() => setIsSearchOpen(true)}
        className="flex flex-col items-center gap-1 py-1 px-3 text-[var(--text-secondary)]"
      >
        <Search className="w-5 h-5" />
        <span className="text-[10px]">Search</span>
      </button>

      <button
        onClick={() => navigate('/wishlist')}
        className={`relative flex flex-col items-center gap-1 py-1 px-3 ${location.pathname === '/wishlist' ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}
      >
        <Heart className="w-5 h-5" />
        <span className="text-[10px]">Wishlist</span>
        {wishlist.length > 0 && (
          <span className="absolute top-0 right-3 bg-[var(--text-primary)] text-[var(--bg-color)] text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
            {wishlist.length}
          </span>
        )}
      </button>

      <button
        onClick={() => setIsMiniCartOpen(true)}
        className="relative flex flex-col items-center gap-1 py-1 px-3 text-[var(--text-secondary)]"
      >
        <ShoppingBag className="w-5 h-5" />
        <span className="text-[10px]">Cart</span>
        {totalCartCount > 0 && (
          <span className="absolute top-0 right-3 bg-[var(--text-primary)] text-[var(--bg-color)] text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
            {totalCartCount}
          </span>
        )}
      </button>

      <button
        onClick={() => navigate('/account')}
        className={`flex flex-col items-center gap-1 py-1 px-3 ${location.pathname.startsWith('/account') ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'}`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px]">Account</span>
      </button>
    </div>
  );
};
