import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  getRevealVariants,
  pageTransitionVariants,
  RevealVariantType,
  staggerContainerVariants,
  staggerItemVariants
} from './variants';
import { MOTION_SPRING, MOTION_VIEWPORT } from './tokens';
import { useMotionCapabilities } from './useMotionCapabilities';

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children, className = '' }) => {
  const { reducedMotion } = useMotionCapabilities();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariantType;
  distance?: number;
  delay?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fade-up',
  distance = 20,
  delay = 0,
  className = ''
}) => {
  const { reducedMotion, isCompactViewport } = useMotionCapabilities();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const effectiveDistance = isCompactViewport ? Math.min(12, distance) : distance;

  return (
    <motion.div
      variants={getRevealVariants(variant, effectiveDistance, delay)}
      initial="hidden"
      whileInView="visible"
      viewport={MOTION_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGroupProps {
  children: React.ReactNode;
  staggerSeconds?: number;
  className?: string;
}

export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  staggerSeconds = 0.055,
  className = ''
}) => {
  const { reducedMotion } = useMotionCapabilities();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={staggerContainerVariants}
      custom={staggerSeconds}
      initial="hidden"
      whileInView="visible"
      viewport={MOTION_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = ''
}) => {
  const { reducedMotion } = useMotionCapabilities();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
};

interface AnimatedCounterProps {
  value: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ value, className = '' }) => {
  return (
    <span className={`inline-flex items-center justify-center overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: -8, opacity: 0, scale: 0.85 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 8, opacity: 0, scale: 0.85 }}
          transition={MOTION_SPRING.tactile}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const PageSkeleton: React.FC = () => (
  <div
    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10"
    role="status"
    aria-label="Loading page content"
  >
    <div className="h-8 w-56 rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-6 aspect-square rounded-2xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
      <div className="lg:col-span-6 space-y-4">
        <div className="h-4 w-32 rounded bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        <div className="h-10 w-3/4 rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        <div className="h-6 w-40 rounded-lg bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        <div className="h-24 w-full rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        <div className="grid grid-cols-2 gap-3 pt-4">
          <div className="h-12 rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
          <div className="h-12 rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        </div>
      </div>
    </div>
  </div>
);
