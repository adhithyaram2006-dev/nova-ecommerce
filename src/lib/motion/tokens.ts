/**
 * NOVA Central Motion Tokens
 *
 * Implements a strict 4-level motion hierarchy:
 * - Level 1 (Micro): Buttons, icons, toggles (120-200ms)
 * - Level 2 (Component): Cards, drawers, modals, filters, mode switches (220-360ms)
 * - Level 3 (Page): Route transitions and primary content settlement (300-460ms)
 * - Level 4 (Showcase): Hero, flagship storytelling, 3D scenes (520-760ms)
 */

export const MOTION_EASE = {
  /** Apple-like fast start, calm precision settle */
  nova: [0.16, 1, 0.3, 1] as const,
  /** Crisp deceleration for exits and overlays */
  exit: [0.4, 0, 1, 1] as const,
  /** Balanced smooth ease for continuous transforms */
  smooth: [0.25, 0.1, 0.25, 1] as const
};

export const MOTION_DURATION = {
  micro: 0.16,
  microFast: 0.12,
  component: 0.28,
  componentSlow: 0.36,
  page: 0.36,
  pageExit: 0.2,
  showcase: 0.62
} as const;

export const MOTION_SPRING = {
  /** Level 1: Crisp button press / heart pop */
  tactile: {
    type: 'spring' as const,
    stiffness: 520,
    damping: 32,
    mass: 0.7
  },
  /** Level 2: Drawers, panels, layout shifts */
  panel: {
    type: 'spring' as const,
    stiffness: 380,
    damping: 36,
    mass: 0.9
  },
  /** Level 4: Pointer-responsive 3D depth damping (luxury configurator feel) */
  depth: {
    stiffness: 120,
    damping: 22,
    mass: 0.8
  }
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.14
} as const;

export const MOTION_3D = {
  cameraDamping: 5.5,
  pointerRotateXDeg: 3.2,
  pointerRotateYDeg: 4.0,
  pointerTranslatePx: 10
} as const;
