import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { useParams, useNavigate } from 'react-router-dom';
import { ProductVisualExperience } from '../components/products/ProductVisualExperience';
import { ProductSpecifications } from '../components/products/ProductSpecifications';
import { ReviewSection } from '../components/products/ReviewSection';
import { ProductCard } from '../components/products/ProductCard';
import { NotFoundPage } from './NotFoundPage';
import { Star, Heart, ShoppingBag, Truck, RotateCcw, Check } from 'lucide-react';
import { SeoHead, getProductJsonLd, getBreadcrumbJsonLd } from '../seo';
import {
  useProductConfigurator,
  ProductConfigurator
} from '../features/product-configurator';
import { initialProducts } from '../data/mockData';
import {
  pdpContainerVariants,
  pdpItemVariants,
  MOTION_SPRING,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  useMotionCapabilities
} from '../lib/motion';

export const ProductDetail: React.FC = () => {
  const { products, toggleWishlist, isInWishlist, addToCart, showToast } = useStore();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const product = products.find(p => p.slug === slug);
  const safeTargetProduct = product || products[0] || initialProducts[0];

  const configurator = useProductConfigurator(safeTargetProduct);

  const { reducedMotion } = useMotionCapabilities();
  const [selectedColor, setSelectedColor] = useState(safeTargetProduct.colors[0]?.name || '');
  const [selectedVariantOption, setSelectedVariantOption] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeChecked, setPincodeChecked] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name || '');
      setSelectedVariantOption({});
      setQuantity(1);
      setJustAdded(false);
    }
  }, [product?.id]);

  if (!product) {
    return <NotFoundPage />;
  }

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode || pincode.length < 6) {
      showToast('Please enter a valid 6-digit PIN code', 'error');
      return;
    }
    setPincodeChecked(true);
    showToast('Delivery available by Thursday, 28 Nov');
  };

  const resolveCartArguments = () => {
    if (!configurator.isCustomizable) {
      return {
        valid: true,
        color: selectedColor,
        variants: selectedVariantOption,
        configuration: undefined
      };
    }

    const validation = configurator.validateConfiguration();
    if (!validation.isValid) {
      showToast(validation.errors[0]?.message || 'Please complete your configuration', 'error');
      return {
        valid: false,
        color: selectedColor,
        variants: selectedVariantOption,
        configuration: undefined
      };
    }

    const summaryItems = configurator.summary.items;
    const colorItem = summaryItems.find(
      item =>
        item.groupId.toLowerCase().includes('color') ||
        item.groupName.toLowerCase().includes('color')
    );

    const resolvedColor = colorItem?.displayValue || product.colors[0]?.name || selectedColor;
    const resolvedVariants: Record<string, string> = {};
    summaryItems.forEach(item => {
      resolvedVariants[item.groupName] = item.displayValue;
    });

    return {
      valid: true,
      color: resolvedColor,
      variants: resolvedVariants,
      configuration: configurator.configuration
    };
  };

  const handleAddToCart = () => {
    const resolved = resolveCartArguments();
    if (!resolved.valid) return;
    addToCart(product, quantity, resolved.color, resolved.variants, resolved.configuration);
    setJustAdded(true);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1100);
  };

  const handleBuyNow = () => {
    const resolved = resolveCartArguments();
    if (!resolved.valid) return;
    addToCart(product, quantity, resolved.color, resolved.variants, resolved.configuration);
    navigate('/checkout');
  };

  const displayedPrice = configurator.isCustomizable
    ? configurator.priceBreakdown.finalPrice
    : product.price;

  const displayedCompareAtPrice = configurator.isCustomizable
    ? configurator.priceBreakdown.finalCompareAtPrice
    : product.compareAtPrice;

  const displayedSku = configurator.isCustomizable
    ? configurator.summary.resolvedSku
    : product.sku;

  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const bundleAccessory = products.find(p => p.slug === 'nova-100w-charger') || products[21];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <SeoHead
        title={`${product.name} | NOVA`}
        description={product.shortDescription || product.description}
        canonicalPath={`/product/${product.slug}`}
        ogImage={product.images[0]}
        ogType="product"
        jsonLd={[
          getProductJsonLd(product),
          getBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: product.category, path: `/shop/${product.category.toLowerCase()}` },
            { name: product.name, path: `/product/${product.slug}` }
          ])
        ]}
      />

      {/* Above the Fold: Visual Experience (360° / 3D or Gallery) & Product Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <motion.div
          className="lg:col-span-6"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProductVisualExperience
            product={product}
            visualState={configurator.visualState}
            activeSummaryBadges={configurator.summary.items.map(i => i.displayValue)}
          />
        </motion.div>

        <motion.div
          className="lg:col-span-6 space-y-6"
          variants={reducedMotion ? undefined : pdpContainerVariants}
          initial={reducedMotion ? false : 'hidden'}
          animate="visible"
        >
          <motion.div variants={reducedMotion ? undefined : pdpItemVariants}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                {product.brand} · {product.category}
              </span>
              <span className="text-xs font-mono text-[var(--text-secondary)]">
                SKU: {displayedSku}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mt-2 tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold text-[var(--text-primary)]">{product.rating}</span>
              </div>
              <span className="text-xs text-[var(--text-secondary)]">({product.reviewCount} verified reviews)</span>
              <span className="text-neutral-300 dark:text-neutral-700">|</span>
              {product.stock > 5 ? (
                <span className="text-xs font-semibold text-green-600 dark:text-green-400">In Stock</span>
              ) : product.stock > 0 ? (
                <span className="text-xs font-semibold text-amber-600">Only {product.stock} left in stock</span>
              ) : (
                <span className="text-xs font-semibold text-red-600">Out of Stock</span>
              )}
            </div>
          </motion.div>

          {/* Pricing */}
          <motion.div
            variants={reducedMotion ? undefined : pdpItemVariants}
            className="flex items-baseline gap-3 pt-2 border-t border-[var(--border-color)] tabular-nums"
          >
            <span className="text-3xl font-bold text-[var(--text-primary)]">
              ₹{displayedPrice.toLocaleString()}
            </span>
            {displayedCompareAtPrice > displayedPrice && (
              <>
                <span className="text-lg text-[var(--text-secondary)] line-through">
                  ₹{displayedCompareAtPrice.toLocaleString()}
                </span>
                <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-2.5 py-1 rounded-full">
                  Save {Math.round(((displayedCompareAtPrice - displayedPrice) / displayedCompareAtPrice) * 100)}%
                </span>
              </>
            )}
          </motion.div>

          <motion.p
            variants={reducedMotion ? undefined : pdpItemVariants}
            className="text-sm text-[var(--text-secondary)] leading-relaxed"
          >
            {product.description}
          </motion.p>

          {/* Product Customization Engine OR Standard Variant Controls */}
          {configurator.isCustomizable ? (
            <ProductConfigurator configurator={configurator} />
          ) : (
            <>
              {/* Color Variants */}
              {product.colors.length > 0 && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Color: <span className="text-[var(--text-primary)]">{selectedColor}</span>
                  </label>
                  <div className="flex gap-3">
                    {product.colors.map((col) => (
                      <button
                        key={col.name}
                        onClick={() => setSelectedColor(col.name)}
                        className={`w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center ${
                          selectedColor === col.name ? 'border-[var(--text-primary)] scale-110' : 'border-neutral-300 dark:border-neutral-700'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      >
                        {selectedColor === col.name && (
                          <Check className={`w-4 h-4 ${col.hex === '#FFFFFF' || col.hex === '#F3F4F6' || col.hex === '#F9FAFB' ? 'text-black' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Other Variants */}
              {product.variants.map((v) => (
                <div key={v.name} className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    {v.name}
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {v.options.map((opt) => {
                      const isSelected = selectedVariantOption[v.name] === opt.value || (!selectedVariantOption[v.name] && opt === v.options[0]);
                      return (
                        <button
                          key={opt.value}
                          disabled={!opt.inStock}
                          onClick={() => setSelectedVariantOption(prev => ({ ...prev, [v.name]: opt.value }))}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                            !opt.inStock
                              ? 'opacity-40 cursor-not-allowed bg-neutral-100 dark:bg-neutral-800 line-through'
                              : isSelected
                              ? 'bg-[var(--text-primary)] text-[var(--bg-color)] border-[var(--text-primary)]'
                              : 'border-[var(--border-color)] hover:border-neutral-400'
                          }`}
                        >
                          {opt.value} {!opt.inStock && ' (Out of stock)'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </>
          )}

          {/* Quantity */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Quantity
            </label>
            <div className="flex items-center border border-[var(--border-color)] rounded-xl w-32 bg-[var(--surface-color)]">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="flex-1 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-l-xl"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="px-4 text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="flex-1 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-r-xl"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart & Buy Now */}
          <motion.div
            variants={reducedMotion ? undefined : pdpItemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
          >
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              transition={MOTION_SPRING.tactile}
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`w-full py-3.5 px-6 rounded-xl border-2 font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 ${
                justAdded
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[var(--text-primary)] text-[var(--text-primary)] hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? (
                  <motion.span
                    key="added"
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.14 }}
                    className="flex items-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <motion.button
              type="button"
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              transition={MOTION_SPRING.tactile}
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="w-full py-3.5 px-6 rounded-xl bg-[var(--text-primary)] text-[var(--bg-color)] font-semibold text-sm hover:opacity-90 transition-opacity shadow-md disabled:opacity-50"
            >
              Buy Now
            </motion.button>
          </motion.div>

          {/* Wishlist Toggle */}
          <motion.button
            type="button"
            variants={reducedMotion ? undefined : pdpItemVariants}
            whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            transition={MOTION_SPRING.tactile}
            onClick={() => toggleWishlist(product.id)}
            className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <motion.span
              key={isInWishlist(product.id) ? 'wishlisted' : 'not-wishlisted'}
              initial={reducedMotion ? false : { scale: 0.72 }}
              animate={{ scale: 1 }}
              transition={MOTION_SPRING.tactile}
              className="inline-flex"
            >
              <Heart className={`w-4 h-4 transition-colors ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
            </motion.span>
            <span>{isInWishlist(product.id) ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
          </motion.button>

          {/* Shipping & PIN Code Check */}
          <div className="p-4 rounded-2xl bg-[var(--surface-color)] border border-[var(--border-color)] space-y-3 text-xs">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Truck className="w-4 h-4 text-[var(--text-primary)]" />
              <span>Free delivery on orders over ₹2,999</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <RotateCcw className="w-4 h-4 text-[var(--text-primary)]" />
              <span>7-day hassle-free replacement & {product.warranty}</span>
            </div>

            <form onSubmit={handleCheckPincode} className="pt-2 border-t border-[var(--border-color)] flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter PIN code"
                className="flex-1 bg-transparent border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-xs focus:outline-none"
              />
              <button type="submit" className="bg-neutral-200 dark:bg-neutral-800 px-3 py-1.5 rounded-lg text-xs font-semibold">
                Check
              </button>
            </form>
            {pincodeChecked && (
              <p className="text-green-600 dark:text-green-400 font-medium">
                ✓ Express delivery available for PIN {pincode}. Cash on Delivery eligible.
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Specifications & Accordion */}
      <ScrollReveal>
        <ProductSpecifications
          description={product.description}
          specifications={product.specifications}
          shippingInfo={product.shippingInfo}
          warranty={product.warranty}
        />
      </ScrollReveal>

      {/* Frequently Bought Together Bundle */}
      {bundleAccessory && bundleAccessory.id !== product.id && (
        <ScrollReveal>
          <div className="p-6 sm:p-8 rounded-2xl bg-[var(--surface-color)] border border-[var(--border-color)] space-y-6">
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Frequently Bought Together</h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex items-center gap-4">
                <img src={product.images[0]} alt={product.name} referrerPolicy="no-referrer" className="w-20 h-20 object-cover rounded-xl border border-[var(--border-color)]" />
                <span className="text-xl font-bold">+</span>
                <img src={bundleAccessory.images[0]} alt={bundleAccessory.name} referrerPolicy="no-referrer" className="w-20 h-20 object-cover rounded-xl border border-[var(--border-color)]" />
              </div>
              <div className="flex-1 space-y-1 text-center sm:text-left">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {product.name} + {bundleAccessory.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Complete your setup and save an extra 5% when purchased together.
                </p>
                <p className="text-lg font-bold text-[var(--text-primary)] pt-1 tabular-nums">
                  Bundle Price: ₹{(displayedPrice + bundleAccessory.price - 300).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => {
                  handleAddToCart();
                  addToCart(bundleAccessory, 1, bundleAccessory.colors[0]?.name);
                  showToast('Bundle added to cart!');
                }}
                className="bg-[var(--text-primary)] text-[var(--bg-color)] px-6 py-3 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                Add Bundle to Cart
              </button>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Customer Reviews */}
      <ScrollReveal>
        <ReviewSection productId={product.id} rating={product.rating} reviewCount={product.reviewCount} />
      </ScrollReveal>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <ScrollReveal>
            <h3 className="text-2xl font-bold text-[var(--text-primary)]">You May Also Like</h3>
          </ScrollReveal>
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <StaggerItem key={p.id}>
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      )}
    </div>
  );
};
