import React from 'react';
import { BadgeCheck } from 'lucide-react';

export interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  verified?: boolean;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  verified = false,
  className = ''
}) => {
  const sizeMap: Record<NonNullable<AvatarProps['size']>, string> = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl'
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'A';

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={`${sizeMap[size]} rounded-full object-cover border border-[var(--border-subtle)]`}
        />
      ) : (
        <div
          aria-label={name}
          className={`${sizeMap[size]} rounded-full bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-bold flex items-center justify-center`}
        >
          {initials}
        </div>
      )}
      {verified && (
        <span
          title="Verified Creator"
          className="absolute -bottom-0.5 -right-0.5 bg-[var(--bg-elevated)] rounded-full p-0.5 border border-[var(--border-subtle)]"
        >
          <BadgeCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
        </span>
      )}
    </div>
  );
};
