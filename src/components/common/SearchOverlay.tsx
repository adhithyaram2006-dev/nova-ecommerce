import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { overlayBackdropVariants, searchPanelVariants } from '../../lib/motion';

export const SearchOverlay: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, products } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus input immediately on mount
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSearchOpen, setIsSearchOpen]);

  const popularSearches = ['Headphones', 'Smart watches', 'Mechanical keyboards', 'Wireless earbuds', 'Docking station', '4K Webcam'];
  const trendingProducts = products.filter(p => p.isBestSeller).slice(0, 3);

  const filteredProducts = query.trim()
    ? products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase()))
    : [];

  const matchedCategories = Array.from(new Set(products.map(p => p.category)))
    .filter(cat => cat.toLowerCase().includes(query.toLowerCase()));

  const handleSelectProduct = (slug: string) => {
    setIsSearchOpen(false);
    navigate(`/product/${slug}`);
  };

  const handleSelectCategory = (category: string) => {
    setIsSearchOpen(false);
    navigate(`/shop/${category.toLowerCase()}`);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          key="search-backdrop"
          variants={overlayBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={() => setIsSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search NOVA catalog"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col items-center pt-16 sm:pt-24 px-4"
        >
          <motion.div
            key="search-panel"
            variants={searchPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[var(--surface-color)] rounded-2xl shadow-2xl border border-[var(--border-color)] overflow-hidden flex flex-col max-h-[80vh]"
          >
            {/* Search Bar Input */}
            <div className="relative flex items-center px-6 py-4 border-b border-[var(--border-color)]">
              <Search className="w-6 h-6 text-neutral-400 mr-4 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, categories..."
                autoFocus
                aria-label="Search products and categories"
                className="w-full bg-transparent text-lg md:text-xl text-[var(--text-primary)] placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-2 text-neutral-400 hover:text-[var(--text-primary)] rounded-full transition-colors ml-2"
                aria-label="Close search overlay"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {!query.trim() ? (
                <>
                  {/* Popular Searches */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Popular searches</h3>
                    <div className="flex flex-wrap gap-2">
                      {popularSearches.map((term) => (
                        <button
                          key={term}
                          onClick={() => setQuery(term)}
                          className="bg-[var(--bg-color)] border border-[var(--border-color)] text-[var(--text-primary)] px-3.5 py-1.5 rounded-full text-sm hover:bg-[var(--text-primary)] hover:text-[var(--bg-color)] transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Trending Products */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Trending products</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {trendingProducts.map((product) => (
                        <div
                          key={product.id}
                          onClick={() => handleSelectProduct(product.slug)}
                          className="group flex items-center gap-3 p-3 rounded-xl border border-[var(--border-color)] hover:border-[var(--text-primary)] cursor-pointer transition-colors"
                        >
                          <img src={product.images[0]} alt={product.name} referrerPolicy="no-referrer" className="w-14 h-14 object-cover rounded-lg bg-[var(--bg-color)]" />
                          <div className="overflow-hidden">
                            <p className="text-xs text-[var(--text-secondary)]">{product.brand}</p>
                            <h4 className="text-sm font-medium text-[var(--text-primary)] truncate group-hover:underline">{product.name}</h4>
                            <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">₹{product.price.toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-6">
                  {/* Categories */}
                  {matchedCategories.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Categories</h3>
                      <div className="space-y-1">
                        {matchedCategories.map((cat) => (
                          <button
                            key={cat}
                            onClick={() => handleSelectCategory(cat)}
                            className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left text-[var(--text-primary)] text-sm font-medium transition-colors"
                          >
                            <span>{cat}</span>
                            <ArrowRight className="w-4 h-4 text-neutral-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Products */}
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">Products ({filteredProducts.length})</h3>
                    {filteredProducts.length === 0 ? (
                      <div className="py-12 text-center">
                        <p className="text-[var(--text-secondary)] text-sm">No products found matching "{query}"</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredProducts.map((product) => (
                          <div
                            key={product.id}
                            onClick={() => handleSelectProduct(product.slug)}
                            className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-color)] hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <img src={product.images[0]} alt={product.name} referrerPolicy="no-referrer" className="w-12 h-12 object-cover rounded-lg bg-[var(--bg-color)]" />
                              <div>
                                <p className="text-xs text-[var(--text-secondary)]">{product.category} • {product.brand}</p>
                                <h4 className="text-sm font-medium text-[var(--text-primary)]">{product.name}</h4>
                              </div>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-sm font-semibold text-[var(--text-primary)]">₹{product.price.toLocaleString()}</p>
                              {product.compareAtPrice > product.price && (
                                <p className="text-xs text-neutral-400 line-through">₹{product.compareAtPrice.toLocaleString()}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
