import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../../types';
import { ResolvedVisualState } from '../../types/productCustomization';
import { ProductGallery } from './ProductGallery';
import { Product3DErrorBoundary } from './Product3DErrorBoundary';
import { RotateCw, Image as ImageIcon, Box } from 'lucide-react';
import { visualModeVariants, useMotionCapabilities } from '../../lib/motion';

// Lazy-load heavy viewers so products without 360° frames or 3D GLB models pay zero runtime cost
const LazyProduct360Viewer = lazy(() => import('./Product360Viewer'));
const LazyProduct3DViewer = lazy(() => import('./Product3DViewer'));

export type ProductVisualMode =
  | 'NORMAL_GALLERY'
  | '360_VIEWER'
  | '3D_MODEL'
  | 'CONFIGURATION_PREVIEW';

export interface ProductVisualExperienceProps {
  product: Product;
  visualState?: ResolvedVisualState;
  activeSummaryBadges?: string[];
}

export const ProductVisualExperience: React.FC<ProductVisualExperienceProps> = ({
  product,
  visualState,
  activeSummaryBadges
}) => {
  const { reducedMotion } = useMotionCapabilities();

  const galleryImages =
    visualState?.galleryImages && visualState.galleryImages.length > 0
      ? visualState.galleryImages
      : product.visuals?.gallery && product.visuals.gallery.length > 0
      ? product.visuals.gallery
      : product.images;

  const viewer360 =
    visualState?.viewer360 && visualState.viewer360.frames.length > 0
      ? visualState.viewer360
      : product.visuals?.viewer360 && product.visuals.viewer360.frames.length > 0
      ? product.visuals.viewer360
      : undefined;

  const model3d =
    visualState?.model3d?.src
      ? visualState.model3d
      : product.visuals?.model3d?.src
      ? product.visuals.model3d
      : undefined;

  const has3DModel = Boolean(model3d?.src);
  const has360 = Boolean(viewer360 && viewer360.frames.length > 0);
  const hasConfigurationPreview = Boolean(
    product.customization &&
      product.customization.enabled !== false &&
      product.customization.groups.length > 0
  );

  const resolveDefaultMode = (): ProductVisualMode => {
    if (has3DModel) return '3D_MODEL';
    if (has360) return '360_VIEWER';
    return 'NORMAL_GALLERY';
  };

  const [mode, setMode] = useState<ProductVisualMode>(resolveDefaultMode);

  useEffect(() => {
    setMode(resolveDefaultMode());
  }, [product.id, has3DModel, has360]);

  if (!has3DModel && !has360 && !hasConfigurationPreview) {
    return <ProductGallery images={galleryImages} productName={product.name} />;
  }

  const activeConfigVisual =
    visualState?.activeVisualKey && product.visuals?.configurationVisuals
      ? product.visuals.configurationVisuals[visualState.activeVisualKey]
      : undefined;

  const previewImageSrc =
    visualState?.previewImage ||
    activeConfigVisual?.previewImage ||
    galleryImages[0] ||
    product.images[0];

  return (
    <div className="space-y-4">
      {/* Mode Switcher Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 bg-[var(--surface-color)] p-1.5 rounded-2xl border border-[var(--border-color)]"
        role="tablist"
        aria-label="Product visual view mode"
      >
        <div className="flex flex-wrap items-center gap-1">
          {has3DModel && model3d && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === '3D_MODEL'}
              onClick={() => setMode('3D_MODEL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                mode === '3D_MODEL'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-color)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Model</span>
            </button>
          )}

          {has360 && viewer360 && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === '360_VIEWER'}
              onClick={() => setMode('360_VIEWER')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                mode === '360_VIEWER'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-color)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>360° View ({viewer360.frames.length})</span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'NORMAL_GALLERY'}
            onClick={() => setMode('NORMAL_GALLERY')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              mode === 'NORMAL_GALLERY'
                ? 'bg-[var(--text-primary)] text-[var(--bg-color)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Gallery ({galleryImages.length})</span>
          </button>

          {hasConfigurationPreview && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'CONFIGURATION_PREVIEW'}
              onClick={() => setMode('CONFIGURATION_PREVIEW')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                mode === 'CONFIGURATION_PREVIEW'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-color)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>Config Preview</span>
            </button>
          )}
        </div>

        {activeSummaryBadges && activeSummaryBadges.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 pr-2 text-[11px] font-mono text-[var(--text-secondary)] truncate max-w-[200px]">
            <span>{activeSummaryBadges.slice(0, 2).join(' · ')}</span>
          </div>
        )}
      </div>

      {/* Smooth Viewing Mode Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${mode}-${visualState?.activeVisualKey || 'default'}`}
          variants={reducedMotion ? undefined : visualModeVariants}
          initial={reducedMotion ? false : 'initial'}
          animate="animate"
          exit={reducedMotion ? undefined : 'exit'}
        >
          {mode === '3D_MODEL' && has3DModel && model3d ? (
            <Product3DErrorBoundary fallbackImage={previewImageSrc} productName={product.name}>
              <Suspense
                fallback={
                  <div className="aspect-square rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-[var(--border-color)] flex items-center justify-center">
                    <span className="text-xs text-[var(--text-secondary)]">
                      Initializing 3D studio scene...
                    </span>
                  </div>
                }
              >
                <LazyProduct3DViewer
                  modelConfig={model3d}
                  productName={product.name}
                  fallbackImage={previewImageSrc}
                  activeVisualLabel={activeConfigVisual?.label}
                />
              </Suspense>
            </Product3DErrorBoundary>
          ) : mode === '360_VIEWER' && has360 && viewer360 ? (
            <Suspense
              fallback={
                <div className="aspect-square rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center">
                  <span className="text-xs text-[var(--text-secondary)]">
                    Initializing 360° viewer...
                  </span>
                </div>
              }
            >
              <LazyProduct360Viewer
                frames={viewer360.frames}
                productName={product.name}
                initialFrame={viewer360.initialFrame}
                autoRotate={viewer360.autoRotate}
                rotationSpeed={viewer360.rotationSpeed}
                frameLabels={viewer360.frameLabels}
                activeVisualLabel={activeConfigVisual?.label}
              />
            </Suspense>
          ) : mode === 'CONFIGURATION_PREVIEW' ? (
            <div className="relative aspect-square rounded-2xl overflow-hidden border border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800">
              <img
                src={previewImageSrc}
                alt={`${product.name} live configuration preview`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-3 bottom-3 p-3.5 rounded-xl bg-black/75 backdrop-blur-md text-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                    {activeConfigVisual?.label || 'Live Configuration Preview'}
                  </span>
                </div>
                {activeSummaryBadges && activeSummaryBadges.length > 0 && (
                  <p className="text-xs text-neutral-200 leading-relaxed">
                    {activeSummaryBadges.join(' · ')}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <ProductGallery images={galleryImages} productName={product.name} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

