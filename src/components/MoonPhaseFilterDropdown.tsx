import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { MoonPhaseFilter } from '../types';
import { MOON_PHASE_OPTIONS, getMoonPhaseMeta } from '../utils/moonPhaseFilter';
import { soundEffects } from '../utils/audioEffects';

interface MoonPhaseDiscProps {
  phase: MoonPhaseFilter;
  size?: number;
}

export const MoonPhaseDisc: React.FC<MoonPhaseDiscProps> = ({ phase, size = 18 }) => {
  const maskId = useId();

  if (phase === 'new') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="#05070f"
          stroke="#9fb4ff"
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        <circle cx="12" cy="12" r="6.2" stroke="#e8ecf5" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    );
  }

  if (phase === 'crescent') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <mask id={`crescent-${maskId}`}>
            <circle cx="12" cy="12" r="9" fill="#ffffff" />
            <circle cx="15.5" cy="10.2" r="7.5" fill="#000000" />
          </mask>
        </defs>
        <circle cx="12" cy="12" r="9" fill="#0b1020" stroke="#9fb4ff" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="12" cy="12" r="9" fill="#e8ecf5" mask={`url(#crescent-${maskId})`} />
      </svg>
    );
  }

  if (phase === 'full') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="9.5" fill="#9fb4ff" fillOpacity="0.18" />
        <circle cx="12" cy="12" r="8" fill="#e8ecf5" stroke="#9fb4ff" strokeOpacity="0.5" strokeWidth="1" />
        <circle cx="9.2" cy="9.5" r="1.4" fill="#b4bfd8" fillOpacity="0.38" />
        <circle cx="14.2" cy="13.8" r="1.9" fill="#b4bfd8" fillOpacity="0.3" />
      </svg>
    );
  }

  if (phase === 'eclipse') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="9.6" stroke="#f2d98d" strokeOpacity="0.45" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="8.2" fill="#05070f" stroke="#f2d98d" strokeWidth="1.5" />
        <path
          d="M 16.8 6.5 A 7.6 7.6 0 0 1 18.2 15.8"
          stroke="#f2d98d"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 'all' phases composite icon
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="9" stroke="#9fb4ff" strokeOpacity="0.65" strokeWidth="1.4" />
      <path d="M 12 3 A 9 9 0 0 0 12 21 Z" fill="#e8ecf5" fillOpacity="0.88" />
      <circle cx="12" cy="12" r="3" fill="#05070f" stroke="#f2d98d" strokeWidth="1.2" />
    </svg>
  );
};

interface MoonPhaseFilterDropdownProps {
  value: MoonPhaseFilter;
  onChange: (nextPhase: MoonPhaseFilter) => void;
  counts: Record<MoonPhaseFilter, number>;
}

export const MoonPhaseFilterDropdown: React.FC<MoonPhaseFilterDropdownProps> = ({
  value,
  onChange,
  counts
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeMeta = getMoonPhaseMeta(value);
  const isFiltered = value !== 'all';

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          soundEffects.playTap(1.05);
          setIsOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Filter artworks by Moon Phase aesthetic"
        className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2.5 transition-all tactile-btn whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4ff] ${
          isOpen || isFiltered
            ? 'bg-[#101830] border-[#9fb4ff]/55 text-[#e8ecf5] shadow-[0_0_20px_-6px_rgba(159,180,255,0.45)]'
            : 'bg-[#0b1020]/90 border-[#e8ecf5]/16 text-[#b4bfd8] hover:text-[#e8ecf5] hover:border-[#9fb4ff]/35'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <MoonPhaseDisc phase={value} size={17} />
          <span className="truncate">
            {value === 'all' ? 'Moon Phase' : activeMeta.shortLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[11px] font-mono tabular-nums ${
              isFiltered ? 'text-[#f2d98d] font-bold' : 'text-[#7f8cae]'
            }`}
          >
            {counts[value] ?? 0}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#9fb4ff] transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Moon Phase Aesthetics"
          className="absolute right-0 sm:right-0 left-0 sm:left-auto mt-2 w-72 sm:w-80 p-1.5 rounded-2xl bg-[#0b1020]/96 backdrop-blur-xl border border-[#e8ecf5]/18 shadow-[0_24px_56px_-12px_rgba(2,4,12,0.95)] z-40 animate-scaleUp space-y-1"
        >
          <div className="px-3 py-1.5 flex items-center justify-between border-b border-[#e8ecf5]/10">
            <span className="text-[11px] font-semibold text-[#9fb4ff]">
              Lunar Aesthetics
            </span>
            <span className="text-[11px] text-[#7f8cae] tabular-nums">
              {counts.all} works
            </span>
          </div>

          {MOON_PHASE_OPTIONS.map((option) => {
            const isSelected = option.id === value;
            const count = counts[option.id] ?? 0;

            return (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  soundEffects.playTap(option.id === 'all' ? 0.95 : 1.15);
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left flex items-center justify-between gap-3 transition-colors tactile-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4ff] ${
                  isSelected
                    ? 'bg-[#9fb4ff]/16 text-[#e8ecf5] border border-[#9fb4ff]/40'
                    : 'text-[#b4bfd8] hover:bg-white/[0.06] hover:text-[#e8ecf5] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MoonPhaseDisc phase={option.id} size={18} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#e8ecf5] truncate">
                      {option.label}
                    </div>
                    <div className="text-[11px] text-[#7f8cae] truncate">
                      {option.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isSelected ? 'text-[#f2d98d] font-bold' : 'text-[#7f8cae]'
                    }`}
                  >
                    {count}
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#9fb4ff]" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
