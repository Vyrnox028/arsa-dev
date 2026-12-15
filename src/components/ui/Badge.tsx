import React from 'react';

export interface BadgeProps {
  variant?: 'default' | 'accent' | 'gold' | 'success' | 'warning' | 'danger';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  children,
  className = ''
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    accent: 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/35',
    gold: 'bg-[var(--gold-accent)]/15 text-[var(--gold-accent)] border-[var(--gold-accent)]/35',
    success: 'bg-[var(--status-success)]/15 text-[var(--status-success)] border-[var(--status-success)]/35',
    warning: 'bg-[var(--status-warning)]/15 text-[var(--status-warning)] border-[var(--status-warning)]/35',
    danger: 'bg-[var(--status-danger)]/15 text-[var(--status-danger)] border-[var(--status-danger)]/35'
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
