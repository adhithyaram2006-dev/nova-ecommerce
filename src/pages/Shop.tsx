import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { useParams, useNavigate } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { SlidersHorizontal, ChevronRight, X } from 'lucide-react';
import {
  overlayBackdropVariants,
  getDrawerPanelVariants,
  MOTION_EASE,
  useMotionCapabilities
} from '../lib/motion';

const leftDrawerVariants = getDrawerPanelVariants('left');

export const Shop: React.FC = () => {
  const { products } = useStore();
  const { category: urlCategory } = useParams<{ category?: string }>();
  const navigate = useNavigate();
  const { reducedMotion } = useMotionCapabilities();

  const categories = ['All', 'Audio', 'Mobile', 'Wearables', 'Computing', 'Accessories', 'Smart Home'];

  const resolveInitialCategory = (param?: string): string => {
    if (!param) return 'All';
    const lower = param.toLowerCase();
    if (['new', 'bestseller', 'deals', 'categories'].includes(lower)) return 'All';
    const match = categories.find(c => c.toLowerCase() === lower);
    return match || 'All';
  };

  const [selectedCategory, setSelectedCategory] = useState<string>(() => resolveInitialCategory(urlCategory));
  const [maxPrice, setMaxPrice] = useState<number>(60000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!urlCategory) {
      setSelectedCategory('All');
      return;
    }
    const lower = urlCategory.toLowerCase();
    if (lower === 'new') {
      setSelectedCategory('All');
      setSortBy('newest');
    } else if (lower === 'bestseller') {
      setSelectedCategory('All');
      setSortBy('bestselling');
    } else if (lower === 'deals') {
      setSelectedCategory('All');
      setSortBy('discount');
    } else {
      setSelectedCategory(resolveInitialCategory(urlCategory));
    }
  }, [urlCategory]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
        if (p.price > maxPrice) return false;
        if (p.rating < minRating) return false;
        if (inStockOnly && p.stock === 0) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'bestselling') return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
        if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
        return 0;
      });
  }, [products, selectedCategory, maxPrice, minRating, inStockOnly, sortBy]);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      navigate('/shop');
    } else {
      navigate(`/shop/${cat.toLowerCase()}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mb-6">
        <button onClick={() => navigate('/')} className="hover:text-[var(--text-primary)]">Home</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[var(--text-primary)] font-medium">Shop {selectedCategory !== 'All' ? `· ${selectedCategory}` : ''}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[var(--border-color)]">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 border border-[var(--border-color)] px-4 py-2.5 rounded-xl text-xs font-medium bg-[var(--surface-color)]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[var(--surface-color)] border border-[var(--border-color)] rounded-xl px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] focus:outline-none"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="newest">Newest Arrivals</option>
            <option value="bestselling">Best Selling</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block space-y-8 pr-6 border-r border-[var(--border-color)]">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
              Categories
            </h3>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                    selectedCategory.toLowerCase() === cat.toLowerCase()
                      ? 'bg-[var(--text-primary)] text-[var(--bg-color)]'
                      : 'text-[var(--text-secondary)] hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Max Price
              </h3>
              <span className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                ₹{maxPrice.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="1000"
              max="60000"
              step="1000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[var(--text-primary)]"
            />
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
              Minimum Rating
            </h3>
            <div className="space-y-2">
              {[0, 4, 4.5, 4.8].map((rate) => (
                <label key={rate} className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
                  <input
                    type="radio"
                    name="rating"
                    checked={minRating === rate}
                    onChange={() => setMinRating(rate)}
                    className="accent-[var(--text-primary)]"
                  />
                  <span>{rate === 0 ? 'All Ratings' : `${rate}★ & above`}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded accent-[var(--text-primary)]"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-[var(--surface-color)] rounded-2xl border border-[var(--border-color)]">
              <p className="text-sm text-[var(--text-secondary)]">No products match your selected filters.</p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setMaxPrice(60000);
                  setMinRating(0);
                  setInStockOnly(false);
                  navigate('/shop');
                }}
                className="bg-[var(--text-primary)] text-[var(--bg-color)] px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout={!reducedMotion ? 'position' : false}
                  transition={{ duration: 0.24, ease: MOTION_EASE.nova }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {isMobileFiltersOpen && (
          <motion.div
            key="mobile-filters-backdrop"
            variants={overlayBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setIsMobileFiltersOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-start lg:hidden"
          >
            <motion.div
              key="mobile-filters-panel"
              variants={leftDrawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="w-4/5 max-w-sm bg-[var(--surface-color)] h-full p-6 overflow-y-auto space-y-6 border-r border-[var(--border-color)] shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-color)]">
                <h3 className="text-lg font-bold">Filters</h3>
                <button
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                  Categories
                </h4>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        handleCategorySelect(cat);
                        setIsMobileFiltersOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                        selectedCategory.toLowerCase() === cat.toLowerCase()
                          ? 'bg-[var(--text-primary)] text-[var(--bg-color)]'
                          : 'text-[var(--text-secondary)] hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3 tabular-nums">
                  Max Price: ₹{maxPrice.toLocaleString()}
                </h4>
                <input
                  type="range"
                  min="1000"
                  max="60000"
                  step="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[var(--text-primary)]"
                />
              </div>

              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-full py-3 bg-[var(--text-primary)] text-[var(--bg-color)] rounded-xl font-medium"
              >
                Apply Filters
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
