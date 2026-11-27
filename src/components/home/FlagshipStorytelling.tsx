import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Product } from '../../types';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SPRING,
  useMotionCapabilities
} from '../../lib/motion';

interface FlagshipStorytellingProps {
  product: Product;
}

interface StoryChapter {
  index: string;
  label: string;
  title: string;
  body: string;
  metricValue: string;
  metricLabel: string;
  imageIndex: number;
}

const CHAPTERS: StoryChapter[] = [
  {
    index: '01',
    label: 'Acoustic Architecture',
    title: '40mm Neodymium Planar Precision.',
    body: 'Custom-tuned diaphragms reproduce ultra-fast transients with near-zero harmonic distortion, revealing spatial detail across every frequency band.',
    metricValue: '40mm',
    metricLabel: 'Planar Driver Core',
    imageIndex: 0
  },
  {
    index: '02',
    label: 'Adaptive Silence',
    title: 'Real-Time -45dB Hybrid ANC.',
    body: 'Six directional beamforming microphones sample ambient acoustics 48,000 times per second, isolating cabin roar and city noise without ear pressure.',
    metricValue: '-45dB',
    metricLabel: 'Active Attenuation',
    imageIndex: 1
  },
  {
    index: '03',
    label: 'Aerospace Craft',
    title: 'Bead-Blasted Aluminum & Memory Foam.',
    body: 'CNC-milled yokes distribute clamping force evenly for multi-hour studio sessions, paired with acoustic microsuede or breathable protein leather cushions.',
    metricValue: '40 hrs',
    metricLabel: 'Continuous Playback',
    imageIndex: 2
  },
  {
    index: '04',
    label: 'Bespoke Configuration',
    title: 'Configure Your Exact Instrument.',
    body: 'Select anodized finish, optional 24-bit/192kHz Planar Reference DAC stage, cushion material, balanced silver cabling, and precision yoke laser engraving.',
    metricValue: '360°',
    metricLabel: 'Interactive Inspection',
    imageIndex: 0
  }
];

export const FlagshipStorytelling: React.FC<FlagshipStorytellingProps> = ({ product }) => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLElement | null>(null);
  const { reducedMotion, allowScrollParallax } = useMotionCapabilities();
  const [activeChapter, setActiveChapter] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center']
  });

  useMotionValueEvent(scrollYProgress, 'change', latest => {
    if (!allowScrollParallax) return;
    const nextIdx = Math.min(
      CHAPTERS.length - 1,
      Math.max(0, Math.floor(latest * CHAPTERS.length))
    );
    setActiveChapter(prev => (prev === nextIdx ? prev : nextIdx));
  });

  const images =
    product.visuals?.gallery && product.visuals.gallery.length > 0
      ? product.visuals.gallery
      : product.images;

  const currentChapter = CHAPTERS[activeChapter] || CHAPTERS[0];
  const activeImage = images[currentChapter.imageIndex % images.length] || product.images[0];

  return (
    <section
      ref={containerRef}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      aria-label={`${product.name} engineering story`}
    >
      <div className="rounded-3xl bg-neutral-950 text-white p-6 sm:p-10 lg:p-14 border border-neutral-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky visual anchor on desktop */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span className="uppercase tracking-[0.18em] text-amber-400 font-semibold">
                Flagship Spotlight
              </span>
              <span className="font-mono tabular-nums">
                {currentChapter.index} / 0{CHAPTERS.length}
              </span>
            </div>

            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-900 border border-white/10">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  src={activeImage}
                  alt={`${product.name} — ${currentChapter.label}`}
                  referrerPolicy="no-referrer"
                  initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.985 }}
                  transition={{ duration: MOTION_DURATION.componentSlow, ease: MOTION_EASE.nova }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
              />

              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-neutral-300">
                    {currentChapter.metricLabel}
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {currentChapter.metricValue}
                  </p>
                </div>

                {/* Chapter indicator dots / clickable steps */}
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Story chapters">
                  {CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.index}
                      type="button"
                      role="tab"
                      aria-selected={activeChapter === idx}
                      aria-label={`Chapter ${ch.index}: ${ch.label}`}
                      onClick={() => setActiveChapter(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        activeChapter === idx
                          ? 'w-7 bg-white'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div>
                <h3 className="text-xl font-bold text-white">{product.name}</h3>
                <p className="text-xs text-neutral-400 tabular-nums">
                  Starting at ₹{product.price.toLocaleString()}
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                transition={MOTION_SPRING.tactile}
                onClick={() => navigate(`/product/${product.slug}`)}
                className="group bg-white text-neutral-950 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold hover:bg-neutral-200 transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <span>Configure & Inspect 360°</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>
            </div>
          </div>

          {/* Scroll-driven / interactive engineering chapters */}
          <div className="lg:col-span-6 space-y-4">
            <div className="pb-4 border-b border-white/10 space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight [text-wrap:balance]">
                {product.name}. Silence the noise.
              </h2>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Scroll or select a chapter to explore how acoustic engineering, material science, and modular customization converge.
              </p>
            </div>

            <div className="space-y-3">
              {CHAPTERS.map((chapter, idx) => {
                const isActive = activeChapter === idx;
                return (
                  <button
                    key={chapter.index}
                    type="button"
                    onClick={() => setActiveChapter(idx)}
                    onFocus={() => setActiveChapter(idx)}
                    className={`w-full text-left p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
                      isActive
                        ? 'bg-white/[0.08] border-white/25'
                        : 'bg-white/[0.02] border-white/8 hover:border-white/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="text-xs font-mono text-amber-400">
                        {chapter.index}. {chapter.label}
                      </span>
                      <span className="text-xs font-mono text-neutral-400 tabular-nums">
                        {chapter.metricValue}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{chapter.title}</h3>
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mt-2">
                      {chapter.body}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
