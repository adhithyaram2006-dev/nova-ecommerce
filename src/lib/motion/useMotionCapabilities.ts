import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface MotionCapabilities {
  reducedMotion: boolean;
  isTouchDevice: boolean;
  isCompactViewport: boolean;
  allowDepthEffects: boolean;
  allowScrollParallax: boolean;
  allowAutoRotate: boolean;
}

/**
 * Evaluates user accessibility preferences and device input capabilities.
 * Keeps desktop showroom depth responsive while keeping mobile & reduced-motion
 * experiences fast, calm, and jank-free.
 */
export function useMotionCapabilities(): MotionCapabilities {
  const prefersReduced = useReducedMotion();
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const compactQuery = window.matchMedia('(max-width: 768px)');

    const sync = () => {
      setIsTouchDevice(coarseQuery.matches);
      setIsCompactViewport(compactQuery.matches);
    };

    sync();

    coarseQuery.addEventListener('change', sync);
    compactQuery.addEventListener('change', sync);
    return () => {
      coarseQuery.removeEventListener('change', sync);
      compactQuery.removeEventListener('change', sync);
    };
  }, []);

  const reducedMotion = Boolean(prefersReduced);

  return {
    reducedMotion,
    isTouchDevice,
    isCompactViewport,
    allowDepthEffects: !reducedMotion && !isTouchDevice && !isCompactViewport,
    allowScrollParallax: !reducedMotion && !isCompactViewport,
    allowAutoRotate: !reducedMotion
  };
}
