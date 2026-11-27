import React, { useCallback } from 'react';
import { useMotionValue, useSpring, useTransform } from 'motion/react';
import { MOTION_3D, MOTION_SPRING } from './tokens';
import { useMotionCapabilities } from './useMotionCapabilities';

export interface PointerDepthOptions {
  maxRotateX?: number;
  maxRotateY?: number;
  maxTranslatePx?: number;
  enabled?: boolean;
}

/**
 * Spring-damped pointer-responsive 3D depth hook.
 * Uses MotionValues directly so pointer movement NEVER triggers React re-renders.
 * Automatically disabled on touch devices, compact viewports, and reduced-motion.
 */
export function usePointerDepth(options: PointerDepthOptions = {}) {
  const { allowDepthEffects } = useMotionCapabilities();
  const isActive = (options.enabled ?? true) && allowDepthEffects;

  const maxRotateX = options.maxRotateX ?? MOTION_3D.pointerRotateXDeg;
  const maxRotateY = options.maxRotateY ?? MOTION_3D.pointerRotateYDeg;
  const maxTranslatePx = options.maxTranslatePx ?? MOTION_3D.pointerTranslatePx;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, MOTION_SPRING.depth);
  const springY = useSpring(rawY, MOTION_SPRING.depth);

  const rotateY = useTransform(springX, [-0.5, 0.5], [-maxRotateY, maxRotateY]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [maxRotateX, -maxRotateX]);
  const translateX = useTransform(springX, [-0.5, 0.5], [-maxTranslatePx, maxTranslatePx]);
  const translateY = useTransform(springY, [-0.5, 0.5], [-maxTranslatePx * 0.7, maxTranslatePx * 0.7]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!isActive || e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
      rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
    },
    [isActive, rawX, rawY]
  );

  const onPointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return {
    isActive,
    rotateX,
    rotateY,
    translateX,
    translateY,
    handlers: isActive
      ? {
          onPointerMove,
          onPointerLeave
        }
      : {}
  };
}
