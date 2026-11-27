import React from 'react';
import { useNavigate } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center space-y-6">
      <h1 className="text-6xl font-black text-[var(--text-primary)]">404</h1>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">We couldn't find that page.</h2>
        <p className="text-[var(--text-secondary)] text-sm">The page you are looking for might have been removed or is temporarily unavailable.</p>
      </div>
      <div className="flex justify-center gap-4 pt-4">
        <button
          onClick={() => navigate('/')}
          className="bg-[var(--text-primary)] text-[var(--bg-color)] px-8 py-3.5 rounded-full text-sm font-semibold shadow-md"
        >
          Back Home
        </button>
        <button
          onClick={() => navigate('/shop')}
          className="border border-[var(--border-color)] px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          Shop Products
        </button>
      </div>
    </div>
  );
};
