import { Variants } from 'motion/react';
import { MOTION_DURATION, MOTION_EASE, MOTION_SPRING } from './tokens';

export const pageTransitionVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.page,
      ease: MOTION_EASE.nova
    }
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: MOTION_DURATION.pageExit,
      ease: MOTION_EASE.exit
    }
  }
};

export type RevealVariantType = 'fade-up' | 'fade' | 'scale' | 'slide-left' | 'slide-right';

export function getRevealVariants(
  type: RevealVariantType = 'fade-up',
  distance = 20,
  delay = 0
): Variants {
  const hiddenBase =
    type === 'fade'
      ? { opacity: 0 }
      : type === 'scale'
      ? { opacity: 0, scale: 0.96 }
      : type === 'slide-left'
      ? { opacity: 0, x: distance }
      : type === 'slide-right'
      ? { opacity: 0, x: -distance }
      : { opacity: 0, y: distance };

  return {
    hidden: hiddenBase,
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: MOTION_DURATION.showcase * 0.82,
        delay,
        ease: MOTION_EASE.nova
      }
    }
  };
}

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: (staggerSeconds: number = 0.055) => ({
    transition: {
      staggerChildren: staggerSeconds,
      delayChildren: 0.04
    }
  })
};

export const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.componentSlow,
      ease: MOTION_EASE.nova
    }
  }
};

export const pdpContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02
    }
  }
};

export const pdpItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.component,
      ease: MOTION_EASE.nova
    }
  }
};

export const overlayBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOTION_DURATION.component * 0.8, ease: MOTION_EASE.smooth }
  },
  exit: {
    opacity: 0,
    transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.exit }
  }
};

export function getDrawerPanelVariants(position: 'left' | 'right' = 'right'): Variants {
  const offset = position === 'right' ? '100%' : '-100%';
  return {
    hidden: { x: offset },
    visible: {
      x: 0,
      transition: MOTION_SPRING.panel
    },
    exit: {
      x: offset,
      transition: {
        duration: MOTION_DURATION.component * 0.85,
        ease: MOTION_EASE.exit
      }
    }
  };
}

export const searchPanelVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -14,
    scale: 0.98
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATION.component,
      ease: MOTION_EASE.nova
    }
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.985,
    transition: {
      duration: MOTION_DURATION.micro,
      ease: MOTION_EASE.exit
    }
  }
};

export const visualModeVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.985
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: MOTION_DURATION.component,
      ease: MOTION_EASE.nova
    }
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    transition: {
      duration: MOTION_DURATION.micro,
      ease: MOTION_EASE.exit
    }
  }
};

export const toastVariants: Variants = {
  initial: { opacity: 0, y: 16, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: MOTION_SPRING.tactile
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.96,
    transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.exit }
  }
};
