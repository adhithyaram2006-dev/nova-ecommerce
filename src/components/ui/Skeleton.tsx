import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div className={`bg-neutral-200 dark:bg-neutral-800 animate-pulse rounded-xl ${className}`} />
  );
};
