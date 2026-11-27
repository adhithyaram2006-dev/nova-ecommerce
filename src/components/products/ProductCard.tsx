import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingBag, Check } from 'lucide-react';
import { MOTION_SPRING, useMotionCapabilities } from '../../lib/motion';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { toggleWishlist, isInWishlist, addToCart } = useStore();
  const navigate = useNavigate();
  const { reducedMotion } = useMotionCapabilities();
  const isWishlisted = isInWishlist(product.id);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const secondaryImage = product.images.length > 1 ? product.images[1] : undefined;
  const hasInteractive360 = Boolean(
    product.visuals?.viewer360 && product.visuals.viewer360.frames.length > 0
  );
  const isConfigurable = Boolean(
    product.customization &&
      product.customization.enabled !== false &&
      product.customization.groups.length > 0
  );

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1, product.colors[0]?.name);
    setJustAdded(true);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 950);
  };

  return (
    <div
      onClick={() => navigate(`/product/${product.slug}`)}
      className="group relative bg-[var(--surface-color)] rounded-2xl border border-[var(--border-color)] p-4 flex flex-col justify-between hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-out cursor-pointer"
    >
      {/* Image Stage */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800 mb-4">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-all duration-500 ease-out ${
            secondaryImage
              ? 'group-hover:scale-[1.04] group-hover:opacity-0'
              : 'group-hover:scale-[1.05]'
          }`}
        />

        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate angle`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.02] group-hover:opacity-100 group-hover:scale-[1.05] transition-all duration-500 ease-out"
          />
        )}

        {/* Quiet Single Status Tag (restraint — no stacked badge sandwiches) */}
        {(product.stock > 0 && product.stock <= 5) ? (
          <span className="absolute top-3 left-3 bg-neutral-950/80 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md backdrop-blur-sm">
            Low Stock
          </span>
        ) : product.isNew ? (
          <span className="absolute top-3 left-3 bg-neutral-950/80 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md backdrop-blur-sm">
            New
          </span>
        ) : product.discountPercentage > 0 ? (
          <span className="absolute top-3 left-3 bg-neutral-950/80 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md backdrop-blur-sm tabular-nums">
            -{product.discountPercentage}%
          </span>
        ) : null}

        {/* Wishlist Micro-Interaction */}
        <motion.button
          type="button"
          whileTap={reducedMotion ? undefined : { scale: 0.86 }}
          transition={MOTION_SPRING.tactile}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/85 dark:bg-neutral-900/85 backdrop-blur-sm text-neutral-700 dark:text-neutral-200 hover:bg-white dark:hover:bg-neutral-900 transition-colors shadow-sm"
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
        >
          <motion.span
            key={isWishlisted ? 'saved' : 'unsaved'}
            initial={reducedMotion ? false : { scale: 0.72 }}
            animate={{ scale: 1 }}
            transition={MOTION_SPRING.tactile}
            className="block"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? 'fill-red-500 text-red-500' : ''
              }`}
            />
          </motion.span>
        </motion.button>

        {/* Quiet capability hint on hover */}
        {(hasInteractive360 || isConfigurable) && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
            <span className="bg-black/75 text-white text-[10px] font-medium px-2.5 py-1 rounded-md backdrop-blur-sm">
              {hasInteractive360 && isConfigurable
                ? '360° View · Configurable'
                : hasInteractive360
                ? '360° Interactive View'
                : 'Configurable'}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-1">
            <span>{product.category}</span>
            <div className="flex items-center gap-1 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-medium text-[var(--text-primary)]">{product.rating}</span>
              <span>({product.reviewCount})</span>
            </div>
          </div>

          <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:translate-x-0.5 transition-transform duration-200 truncate">
            {product.name}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-1">
            {product.shortDescription}
          </p>
        </div>

        {/* Color Swatches */}
        <div className="flex items-center gap-1.5 my-3">
          {product.colors.map((c, i) => (
            <span
              key={i}
              className="w-3 h-3 rounded-full border border-neutral-300 dark:border-neutral-600"
              style={{ backgroundColor: c.hex }}
              title={c.name}
            />
          ))}
        </div>
      </div>

      {/* Stable Price Baseline & Tactile Quick Add */}
      <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between mt-2">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-base font-bold text-[var(--text-primary)]">
            ₹{product.price.toLocaleString()}
          </span>
          {product.compareAtPrice > product.price && (
            <span className="text-xs text-[var(--text-secondary)] line-through">
              ₹{product.compareAtPrice.toLocaleString()}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={reducedMotion ? undefined : { scale: 0.95 }}
          transition={MOTION_SPRING.tactile}
          onClick={handleQuickAdd}
          disabled={product.stock === 0}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : 'bg-[var(--text-primary)] text-[var(--bg-color)] hover:opacity-90'
          }`}
          aria-label={`Add ${product.name} to cart`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {justAdded ? (
              <motion.span
                key="added"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.14 }}
                className="flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </motion.span>
            ) : (
              <motion.span
                key="idle"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.14 }}
                className="flex items-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{product.stock === 0 ? 'Out of Stock' : 'Add'}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
};
