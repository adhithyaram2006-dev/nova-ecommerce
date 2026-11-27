import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Headphones,
  Smartphone,
  Watch,
  Laptop,
  Plug,
  Home as HomeIcon
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Product } from '../../types';
import {
  MOTION_EASE,
  MOTION_DURATION,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
  useMotionCapabilities
} from '../../lib/motion';

interface CategoryShowroomProps {
  products: Product[];
}

const CATEGORY_META = [
  {
    name: 'Audio',
    icon: Headphones,
    tagline: 'Planar clarity & adaptive silence',
    desc: 'Headphones, Earbuds & Speakers'
  },
  {
    name: 'Mobile',
    icon: Smartphone,
    tagline: 'Machined titanium computing',
    desc: 'Smartphones, Foldables & Tablets'
  },
  {
    name: 'Wearables',
    icon: Watch,
    tagline: 'Precision biometric telemetry',
    desc: 'Smartwatches, Rings & Trackers'
  },
  {
    name: 'Computing',
    icon: Laptop,
    tagline: 'Tactile creator instruments',
    desc: 'Mechanical Keyboards, 4K Displays & Docks'
  },
  {
    name: 'Accessories',
    icon: Plug,
    tagline: 'High-density GaN power & travel',
    desc: 'Chargers, Hubs & Protection'
  },
  {
    name: 'Smart Home',
    icon: HomeIcon,
    tagline: 'Ambient architecture control',
    desc: 'Hubs, Lighting & Sensors'
  }
];

export const CategoryShowroom: React.FC<CategoryShowroomProps> = ({ products }) => {
  const navigate = useNavigate();
  const { reducedMotion } = useMotionCapabilities();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            Hardware Ecosystem
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
            Explore the Showroom
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="group text-sm font-semibold text-[var(--text-primary)] hover:opacity-80 flex items-center gap-1.5 transition-opacity whitespace-nowrap"
        >
          <span>View all {products.length} products</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </ScrollReveal>

      <StaggerGroup
        staggerSeconds={0.05}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {CATEGORY_META.map(cat => {
          const Icon = cat.icon;
          const catProducts = products.filter(
            p => p.category.toLowerCase() === cat.name.toLowerCase()
          );
          const heroImg = catProducts[0]?.images[0];

          return (
            <StaggerItem key={cat.name}>
              <motion.button
                type="button"
                onClick={() => navigate(`/shop/${cat.name.toLowerCase()}`)}
                whileHover={reducedMotion ? undefined : { y: -3 }}
                whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                transition={{ duration: MOTION_DURATION.component, ease: MOTION_EASE.nova }}
                className="group relative w-full text-left overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--surface-color)] hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--text-primary)]"
              >
                {/* Layered visual backdrop with restrained depth shift */}
                <div className="relative h-44 w-full overflow-hidden bg-neutral-900">
                  {heroImg && (
                    <img
                      src={heroImg}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-500 ease-out"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/35 to-transparent"
                  />

                  <div className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-neutral-950/75 border border-white/15 flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-105">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight">{cat.name}</h3>
                      <p className="text-xs text-neutral-300">{cat.tagline}</p>
                    </div>
                    <span className="text-[11px] font-mono text-neutral-300 tabular-nums shrink-0">
                      {catProducts.length} items
                    </span>
                  </div>
                </div>

                {/* Clean footer bar */}
                <div className="px-5 py-3.5 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="truncate">{cat.desc}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[var(--text-primary)] transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </motion.button>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
};
