import React, { useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { overlayBackdropVariants, getDrawerPanelVariants } from '../../lib/motion';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  position?: 'left' | 'right';
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({ isOpen, onClose, title, position = 'right', children }) => {
  const panelVariants = useMemo(() => getDrawerPanelVariants(position), [position]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const justifyClass = position === 'right' ? 'justify-end' : 'justify-start';
  const borderClass = position === 'right' ? 'border-l' : 'border-r';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="drawer-backdrop"
          variants={overlayBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title || 'Drawer panel'}
          className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex ${justifyClass}`}
        >
          <motion.div
            key="drawer-panel"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md bg-[var(--surface-color)] h-full shadow-2xl flex flex-col ${borderClass} border-[var(--border-color)]`}
          >
            <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{title}</h2>
              <button
                onClick={onClose}
                className="p-2 text-neutral-400 hover:text-[var(--text-primary)] rounded-full transition-colors"
                aria-label="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
