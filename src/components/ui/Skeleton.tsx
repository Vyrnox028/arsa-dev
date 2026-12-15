import React from 'react';

export interface SkeletonProps {
  className?: string;
  variant?: 'rect' | 'circle' | 'text';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = 'h-4 w-full',
  variant = 'rect'
}) => {
  const shape =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'text'
      ? 'rounded h-3'
      : 'rounded-[var(--radius-control)]';

  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-[var(--surface-subtle)] ${shape} ${className}`}
    />
  );
};
