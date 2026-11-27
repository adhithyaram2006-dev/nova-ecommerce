import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Search } from 'lucide-react';

export const SearchTrigger: React.FC = () => {
  const { setIsSearchOpen } = useStore();

  return (
    <button
      onClick={() => setIsSearchOpen(true)}
      className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
      aria-label="Search products"
    >
      <Search className="w-5 h-5" />
      <span className="hidden md:inline text-sm">Search products...</span>
    </button>
  );
};
