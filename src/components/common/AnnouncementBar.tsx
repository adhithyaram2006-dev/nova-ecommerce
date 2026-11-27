import React, { useState } from 'react';
import { X } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Announcement"
      className="bg-neutral-900 text-neutral-200 dark:bg-neutral-800 dark:text-neutral-200 text-xs sm:text-sm py-2 px-4 text-center font-medium relative tracking-wide"
    >
      <span>Free shipping on orders over ₹2,999 • 7-day easy returns</span>
      <button
        onClick={() => setIsVisible(false)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors p-1"
        aria-label="Close announcement"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
