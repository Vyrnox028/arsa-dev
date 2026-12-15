import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GrowthComparison } from '../../types';
import { Sparkles, TrendingUp, Calendar, ArrowRight, Layers } from 'lucide-react';
import { generateProceduralArtworkSvg } from '../../utils/proceduralArt';

interface BeforeAfterComparisonProps {
  comparison: GrowthComparison;
}

export const BeforeAfterComparison: React.FC<BeforeAfterComparisonProps> = ({ comparison }) => {
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100%
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<'slider' | 'sideBySide'>('slider');

  const beforeImageUrl = comparison.beforeImageUrl || comparison.olderArtwork?.imageUrl || generateProceduralArtworkSvg('before-study', 'portrait', 'Initial Study');
  const beforeTitle = comparison.beforeTitle || comparison.olderArtwork?.title || 'Initial Artwork Phase';
  const beforeDate = comparison.beforeDate || comparison.olderArtwork?.date || 'Earlier';

  const afterImageUrl = comparison.afterImageUrl || comparison.newerArtwork?.imageUrl || generateProceduralArtworkSvg('after-masterpiece', 'architectural', 'Mastery Stage');
  const afterTitle = comparison.afterTitle || comparison.newerArtwork?.title || 'Current Mastery Stage';
  const afterDate = comparison.afterDate || comparison.newerArtwork?.date || 'Present';

  const aspectName = comparison.aspectName || 'Chiaroscuro & Technique';
  const timeframeLabel = comparison.timeframeLabel || 'Progression';
  const artemisInsight = comparison.artemisInsight || 'Marked progression across compositional balance, tonal hierarchy, and brushwork finesse.';
  const keyDifferences = Array.isArray(comparison.keyDifferences) && comparison.keyDifferences.length > 0
    ? comparison.keyDifferences
    : (comparison.growthIndicators?.map(g => `${g.name}: ${g.change} — ${g.note}`) || ['Dynamic lighting hierarchy', 'Cohesive atmospheric depth', 'Intentional mark-making']);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(parseFloat(e.target.value));
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-[#090E1A] border border-white/15 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              PORTFOLIO EVOLUTION
            </span>
            <span className="text-xs text-white/50">{timeframeLabel} Transformation</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
            {aspectName} Mastery Comparison
          </h3>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10 shrink-0">
          <button
            onClick={() => setViewMode('slider')}
            className={`tactile-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'slider'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Interactive Split-Slider
          </button>
          <button
            onClick={() => setViewMode('sideBySide')}
            className={`tactile-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'sideBySide'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Side-by-Side
          </button>
        </div>
      </div>

      {/* Comparison Container */}
      {viewMode === 'slider' ? (
        <div className="relative aspect-[16/9] max-h-[440px] w-full rounded-2xl overflow-hidden bg-black/60 border border-white/10 shadow-2xl select-none group">
          {/* AFTER (Full Background Image) */}
          <img
            src={afterImageUrl}
            alt={afterTitle}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* BEFORE (Clipped on Left based on sliderPosition) */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ width: `${sliderPosition}%` }}
          >
            <img
              src={beforeImageUrl}
              alt={beforeTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover max-w-none"
              style={{ width: '100%', minWidth: '100%' }}
            />
          </div>

          {/* Dividing Vertical Line */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-amber-400 shadow-lg shadow-amber-400/50 pointer-events-none"
            style={{ left: `calc(${sliderPosition}% - 2px)` }}
          >
            {/* Center Drag Handle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-amber-500 text-black border-2 border-white shadow-xl flex items-center justify-center text-xs font-bold font-mono">
              ↔
            </div>
          </div>

          {/* Top Floating Labels */}
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4 pointer-events-none max-w-[45%]">
            <span className="block px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-[10px] sm:text-xs font-semibold text-white/90 border border-white/10 shadow-lg truncate">
              EARLIER: {beforeTitle} ({beforeDate})
            </span>
          </div>
          <div className="absolute top-3 sm:top-4 right-3 sm:right-4 pointer-events-none max-w-[45%]">
            <span className="block px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-amber-500/90 backdrop-blur-md text-[10px] sm:text-xs font-bold text-black border border-amber-300 shadow-lg truncate">
              CURRENT: {afterTitle} ({afterDate})
            </span>
          </div>

          {/* Transparent Input Slider Overlay */}
          <input
            type="range"
            min="0"
            max="100"
            value={sliderPosition}
            onChange={handleSliderChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
          />
        </div>
      ) : (
        /* Side by Side Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/70">
              <span className="font-semibold text-white">1. Early Phase Study ({beforeDate})</span>
              <span className="text-white/40">{beforeTitle}</span>
            </div>
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-black/40 border border-white/10">
              <img
                src={beforeImageUrl}
                alt={beforeTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/70">
              <span className="font-semibold text-amber-300">2. Current Mastery Stage ({afterDate})</span>
              <span className="text-amber-300/60 font-medium">{afterTitle}</span>
            </div>
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-black/40 border border-amber-500/30">
              <img
                src={afterImageUrl}
                alt={afterTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {/* Artemis Insight & Technical Growth Factors */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
        {/* Artemis Commentary */}
        <div className="md:col-span-7 p-4 sm:p-5 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-2">
          <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Artemis Technical Analysis on Shift
          </div>
          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed italic">
            "{artemisInsight}"
          </p>
        </div>

        {/* Growth Key Points */}
        <div className="md:col-span-5 p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
          <div className="text-xs font-bold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Key Upgrades Realized
          </div>
          <div className="space-y-1.5 text-xs text-white/80">
            {keyDifferences.map((diff, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                <span>{diff}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
