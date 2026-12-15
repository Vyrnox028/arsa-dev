import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'splash';
  showWordmark?: boolean;
  showEditionTag?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-8 h-8', svg: 22, title: 'text-xl', sub: 'text-[10px]' },
  md: { box: 'w-9 h-9', svg: 24, title: 'text-2xl', sub: 'text-[11px]' },
  lg: { box: 'w-12 h-12', svg: 32, title: 'text-3xl', sub: 'text-xs' },
  splash: { box: 'w-20 h-20', svg: 52, title: 'text-5xl sm:text-6xl', sub: 'text-xs' }
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'sm',
  showWordmark = true,
  showEditionTag = true,
  className = ''
}) => {
  const dim = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${dim.box} rounded-[var(--radius-control)] bg-[var(--bg-canvas)] border border-[var(--border-hover)] flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden`}
        aria-hidden="true"
      >
        <svg
          width={dim.svg}
          height={dim.svg}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Royal Crown poised above the Crescent Moon */}
          <path
            d="M21 21L24.5 11.5L32 16.5L39.5 11.5L43 21H21Z"
            fill="var(--gold-accent, #f2d98d)"
            stroke="var(--accent-primary, #e2be68)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="9.5" r="1.8" fill="var(--gold-accent, #f2d98d)" />
          <circle cx="32" cy="8.5" r="2.1" fill="var(--text-primary, #f7f3eb)" />
          <circle cx="39.5" cy="9.5" r="1.8" fill="var(--gold-accent, #f2d98d)" />
          <path
            d="M22.5 23.5H41.5"
            stroke="var(--accent-primary, #e2be68)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Sculpted Crescent Moon */}
          <path
            d="M36.5 28.5C27.4 28.5 20.5 35.4 20.5 44.1C20.5 52.8 27.4 58 36.1 58C41.8 58 46.8 55.2 49.5 50.6C46.5 52.1 43.2 52.5 39.8 51.6C32.5 49.7 28.1 42.3 30.1 35.1C31 31.8 33.4 29.7 36.5 28.5Z"
            fill="var(--text-primary, #f7f3eb)"
            stroke="var(--gold-accent, #f2d98d)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Guiding Star */}
          <path
            d="M45 34L46.2 37.3L49.5 38.5L46.2 39.7L45 43L43.8 39.7L40.5 38.5L43.8 37.3L45 34Z"
            fill="var(--gold-accent, #f2d98d)"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex items-baseline gap-2 min-w-0 pr-0.5">
          <span
            className={`font-display ${dim.title} font-bold tracking-[0.04em] text-[var(--text-primary)] leading-none`}
          >
            Arsa
          </span>
          {showEditionTag && (
            <span
              className={`${dim.sub} font-mono font-semibold text-[var(--gold-accent)] tracking-wider`}
            >
              2.0
            </span>
          )}
        </div>
      )}
    </div>
  );
};
