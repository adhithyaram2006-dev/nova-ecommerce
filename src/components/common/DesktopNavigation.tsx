import React from 'react';
import { motion } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MOTION_SPRING } from '../../lib/motion';

const NAV_ITEMS = [
  { label: 'Shop', path: '/shop', isSpecial: false },
  { label: 'Categories', path: '/shop/categories', isSpecial: false },
  { label: 'New Arrivals', path: '/shop/new', isSpecial: false },
  { label: 'Best Sellers', path: '/shop/bestseller', isSpecial: false },
  { label: 'Deals', path: '/shop/deals', isSpecial: true }
];

export const DesktopNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isItemActive = (path: string) => {
    if (path === '/shop') {
      return (
        location.pathname === '/shop' ||
        (location.pathname.startsWith('/shop/') &&
          !['/shop/categories', '/shop/new', '/shop/bestseller', '/shop/deals'].includes(
            location.pathname
          ))
      );
    }
    return location.pathname === path;
  };

  return (
    <nav className="hidden lg:flex items-center gap-8 ml-8" aria-label="Desktop Navigation">
      {NAV_ITEMS.map((item) => {
        const active = isItemActive(item.path);
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`relative py-2 text-sm font-medium transition-colors ${
              item.isSpecial
                ? 'text-amber-600 dark:text-amber-400 hover:opacity-85'
                : active
                ? 'text-[var(--text-primary)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>{item.label}</span>
            {active && (
              <motion.span
                layoutId="desktop-nav-underline"
                transition={MOTION_SPRING.tactile}
                className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                  item.isSpecial
                    ? 'bg-amber-600 dark:bg-amber-400'
                    : 'bg-[var(--text-primary)]'
                }`}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
