import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAdmin, loading, profile } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--text-primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Frontend check + Database RLS backstop
  if (!isAdmin && profile?.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">Access Restricted</h1>
        <p className="text-sm text-neutral-500 max-w-md">
          Your account does not have administrative permissions. Administrative access is restricted and enforced by database-level Row Level Security.
        </p>
        <button
          onClick={() => window.location.href = '/account'}
          className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 px-6 py-3 rounded-xl text-sm font-semibold"
        >
          Return to Customer Account
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
