import React from 'react';
import { CheckCircle, Info, AlertCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'info' | 'error';
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success' }) => {
  return (
    <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 flex items-center gap-3 bg-neutral-900 text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900 px-5 py-3.5 rounded-xl shadow-2xl border border-neutral-800 dark:border-neutral-200 animate-fade-in">
      {type === 'error' ? (
        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
      ) : type === 'info' ? (
        <Info className="w-5 h-5 text-blue-400 shrink-0" />
      ) : (
        <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
      )}
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
};
