import React, { lazy, Suspense, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Product } from '../../types';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SPRING,
  useMotionCapabilities,
  usePointerDepth
} from '../../lib/motion';
import { Product3DErrorBoundary } from '../products/Product3DErrorBoundary';

const LazyProduct3DViewer = lazy(() => import('../products/Product3DViewer'));

interface HeroShowroomProps {
  featured?: Product;
}

export const HeroShowroom: React.FC<HeroShowroomProps> = ({ featured }) => {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { allowScrollParallax, reducedMotion } = useMotionCapabilities();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  });

  // Controlled multi-layer scroll depth (compositor-only properties)
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const metaOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.35]);

  // Subtle spring-damped pointer depth on desktop
  const pointerDepth = usePointerDepth({
    maxRotateX: 2.6,
    maxRotateY: 3.4,
    maxTranslatePx: 9
  });

  const heroModel3d = featured?.visuals?.model3d?.src ? featured.visuals.model3d : undefined;
  const heroImage =
    featured?.images[0] ||
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85';
  const heroSlug = featured?.slug || 'nova-air-pro';
  const heroName = featured?.name || 'Nova Air Pro';
  const heroPrice = featured?.price ?? 7999;

  return (
    <section
      ref={sectionRef}
      {...pointerDepth.handlers}
      className="relative overflow-hidden bg-neutral-950 text-white"
    >
      {/* Layer 1: Subtle ambient studio light field */}
      <motion.div
        aria-hidden="true"
        style={allowScrollParallax ? { y: bgY } : undefined}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute -top-32 right-0 w-[560px] h-[560px] rounded-full bg-neutral-700/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[420px] h-[420px] rounded-full bg-amber-500/10 blur-3xl" />
      </motion.div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Layer 4: Foreground editorial typography */}
          <motion.div
            style={allowScrollParallax ? { y: textY } : undefined}
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.showcase, ease: MOTION_EASE.nova }}
            className="lg:col-span-6 space-y-6"
          >
            <motion.p
              style={allowScrollParallax ? { opacity: metaOpacity } : undefined}
              className="text-xs font-medium tracking-[0.2em] uppercase text-amber-400"
            >
              NOVA 2026 Hardware Showroom
            </motion.p>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] [text-wrap:balance]">
              Technology, <br />
              <span className="text-neutral-400">refined for clarity.</span>
            </h1>

            <p className="text-neutral-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Explore precision-machined audio, mobile, wearable, and desktop instruments engineered with aerospace aluminum and adaptive intelligence.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={MOTION_SPRING.tactile}
                onClick={() => navigate('/shop')}
                className="group bg-white text-neutral-950 px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-neutral-200 transition-colors flex items-center gap-2 shadow-lg whitespace-nowrap"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={MOTION_SPRING.tactile}
                onClick={() => navigate(`/product/${heroSlug}`)}
                className="border border-white/25 bg-white/5 text-white px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Configure {heroName}
              </motion.button>
            </div>

            <motion.div
              style={allowScrollParallax ? { opacity: metaOpacity } : undefined}
              className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-4 border-t border-white/10 text-xs text-neutral-400"
            >
              <span>Anodized Aerospace Aluminum</span>
              <span aria-hidden="true">·</span>
              <span>Interactive 360° Inspection</span>
              <span aria-hidden="true">·</span>
              <span>Custom Hardware Finishes</span>
            </motion.div>
          </motion.div>

          {/* Layer 3: Product Visual Stage (Real 3D GLB/GLTF if present, otherwise depth-staged studio photography) */}
          <div className="lg:col-span-6" style={{ perspective: 1100 }}>
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: MOTION_DURATION.showcase,
                delay: 0.08,
                ease: MOTION_EASE.nova
              }}
              style={{
                ...(allowScrollParallax ? { y: visualY, scale: visualScale } : {}),
                ...(pointerDepth.isActive
                  ? {
                      rotateX: pointerDepth.rotateX,
                      rotateY: pointerDepth.rotateY,
                      x: pointerDepth.translateX,
                      y: pointerDepth.translateY,
                      transformStyle: 'preserve-3d' as const
                    }
                  : {})
              }}
            >
              {heroModel3d ? (
                <Product3DErrorBoundary fallbackImage={heroImage} productName={heroName}>
                  <Suspense
                    fallback={
                      <div className="aspect-[4/3] rounded-3xl bg-neutral-900 border border-white/10 animate-pulse" />
                    }
                  >
                    <LazyProduct3DViewer
                      modelConfig={heroModel3d}
                      productName={heroName}
                      fallbackImage={heroImage}
                    />
                  </Suspense>
                </Product3DErrorBoundary>
              ) : (
                <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl aspect-[4/3] bg-neutral-900 group">
                  <img
                    src={heroImage}
                    alt={heroName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                  />
                  <div className="absolute bottom-5 left-5 right-5 bg-neutral-950/80 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/12 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-widest text-amber-400 font-semibold">
                        Featured Flagship
                      </p>
                      <h2 className="text-lg font-bold text-white truncate">{heroName}</h2>
                      <p className="text-xs text-neutral-300 truncate">
                        Adaptive ANC · 40h Battery · Configurable
                      </p>
                    </div>
                    <motion.button
                      type="button"
                      whileHover={reducedMotion ? undefined : { scale: 1.03 }}
                      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                      transition={MOTION_SPRING.tactile}
                      onClick={() => navigate(`/product/${heroSlug}`)}
                      className="bg-white text-neutral-950 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 tabular-nums"
                    >
                      ₹{heroPrice.toLocaleString()} →
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
