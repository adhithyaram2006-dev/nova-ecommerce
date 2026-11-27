import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, X } from 'lucide-react';
import {
  MOTION_DURATION,
  MOTION_EASE,
  overlayBackdropVariants,
  useMotionCapabilities
} from '../../lib/motion';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ images, productName }) => {
  const { reducedMotion } = useMotionCapabilities();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
  }, [images]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFullscreen]);

  const activeSrc = images[selectedIndex] || images[0];

  return (
    <div className="space-y-4">
      {/* Main Image with smooth crossfade */}
      <div className="relative aspect-square rounded-2xl bg-neutral-100 dark:bg-neutral-800 overflow-hidden border border-neutral-200 dark:border-neutral-800 group">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeSrc}
            src={activeSrc}
            alt={`${productName} view ${selectedIndex + 1}`}
            referrerPolicy="no-referrer"
            initial={reducedMotion ? false : { opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: MOTION_DURATION.component * 0.85, ease: MOTION_EASE.nova }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          className="absolute bottom-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-neutral-900/95 text-neutral-800 dark:text-neutral-200 shadow-md opacity-80 sm:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200 hover:scale-105"
          aria-label="Zoom image"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} of ${images.length}`}
              aria-pressed={selectedIndex === idx}
              className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                selectedIndex === idx
                  ? 'border-neutral-900 dark:border-white shadow-sm scale-[1.02]'
                  : 'border-neutral-200 dark:border-neutral-800 opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Animated Fullscreen Lightbox */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} zoomed image`}
            variants={overlayBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setIsFullscreen(false)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Close zoomed image"
              className="absolute top-6 right-6 p-3 rounded-full bg-neutral-800 text-white hover:bg-neutral-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              src={activeSrc}
              alt={productName}
              referrerPolicy="no-referrer"
              onClick={e => e.stopPropagation()}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: MOTION_DURATION.component, ease: MOTION_EASE.nova }}
              className="max-w-full max-h-[85vh] object-contain rounded-xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
