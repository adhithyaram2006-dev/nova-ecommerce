import React from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { Heart } from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { wishlist, products } = useStore();
  const navigate = useNavigate();

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  if (wishlistedProducts.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-[var(--surface-color)] border border-[var(--border-color)] flex items-center justify-center mx-auto">
          <Heart className="w-10 h-10 text-[var(--text-secondary)]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Your wishlist is empty.</h2>
          <p className="text-[var(--text-secondary)] text-sm">Save products you love and find them here later.</p>
        </div>
        <button
          onClick={() => navigate('/shop')}
          className="bg-[var(--text-primary)] text-[var(--bg-color)] px-8 py-3.5 rounded-full text-sm font-semibold hover:opacity-95 shadow-md"
        >
          Explore Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">My Wishlist</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{wishlistedProducts.length} items saved</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlistedProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
