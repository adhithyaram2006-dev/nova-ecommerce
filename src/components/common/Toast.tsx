import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { CheckCircle, Info, AlertCircle } from 'lucide-react';
import { toastVariants } from '../../lib/motion';

export const Toast: React.FC = () => {
  const { toast } = useStore();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.message}
          variants={toastVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 flex items-center gap-3 bg-neutral-900 text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900 px-5 py-3.5 rounded-xl shadow-2xl border border-neutral-800 dark:border-neutral-200"
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-5 h-5 text-blue-400 shrink-0" />
          ) : (
            <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-600 shrink-0" />
          )}
          <p className="text-sm font-medium">{toast.message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
