import React, { useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { Sun, Moon, Monitor } from 'lucide-react';

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useStore();

  useEffect(() => {
    const savedTheme = (localStorage.getItem('nova_theme') as 'light' | 'dark' | 'system') || 'system';
    setTheme(savedTheme);
  }, [setTheme]);

  const handleSelect = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    localStorage.setItem('nova_theme', newTheme);
  };

  return (
    <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl border border-[var(--border-color)]">
      <button
        onClick={() => handleSelect('light')}
        className={`p-2 rounded-lg text-xs font-medium transition-all ${theme === 'light' ? 'bg-white dark:bg-neutral-900 text-[var(--text-primary)] shadow-sm' : 'text-neutral-500 hover:text-[var(--text-primary)]'}`}
        title="Light Mode"
        aria-label="Light Mode"
      >
        <Sun className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleSelect('dark')}
        className={`p-2 rounded-lg text-xs font-medium transition-all ${theme === 'dark' ? 'bg-white dark:bg-neutral-900 text-[var(--text-primary)] shadow-sm' : 'text-neutral-500 hover:text-[var(--text-primary)]'}`}
        title="Dark Mode"
        aria-label="Dark Mode"
      >
        <Moon className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleSelect('system')}
        className={`p-2 rounded-lg text-xs font-medium transition-all ${theme === 'system' ? 'bg-white dark:bg-neutral-900 text-[var(--text-primary)] shadow-sm' : 'text-neutral-500 hover:text-[var(--text-primary)]'}`}
        title="System Preference"
        aria-label="System Preference"
      >
        <Monitor className="w-4 h-4" />
      </button>
    </div>
  );
};
