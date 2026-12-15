import React from 'react';
import { motion } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import { Sparkles, ChevronRight, Trophy, ShieldCheck, Star } from 'lucide-react';
import { ArtistLevelBadge } from './ArtistLevelBadge';

interface XpProgressBarProps {
  compact?: boolean;
  onOpenLevelsModal?: () => void;
  className?: string;
}

export const XpProgressBar: React.FC<XpProgressBarProps> = ({
  compact = false,
  onOpenLevelsModal,
  className = ''
}) => {
  const { userXp, artistLevelInfo } = useArsa();
  const { currentLevel, nextLevel, progressPercent, xpRemainingInLevel, xpInCurrentLevel, levelSpan } = artistLevelInfo;

  if (compact) {
    return (
      <div 
        onClick={onOpenLevelsModal}
        className={`group cursor-pointer flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/5 transition-all ${className}`}
        title="View Artist Level & XP Progress"
      >
        <ArtistLevelBadge levelNumber={currentLevel.level} size="xs" showTitle={false} />
        <div className="w-20 hidden sm:block">
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div 
              className={`h-full bg-gradient-to-r ${currentLevel.color} transition-all duration-500`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        <span className="text-[11px] font-medium text-amber-300 flex items-center gap-0.5 font-mono">
          <Sparkles className="w-3 h-3 text-amber-400" />
          {userXp}
        </span>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl bg-gradient-to-br from-[#0c1222]/90 to-[#070B16]/95 border border-white/10 shadow-xl backdrop-blur-md relative overflow-hidden ${className}`}>
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ArtistLevelBadge levelNumber={currentLevel.level} size="sm" />
            <span className="text-xs text-white/50">Artist Progression</span>
          </div>
          <h4 className="text-base font-serif font-bold text-white flex items-center gap-1.5">
            {currentLevel.title}
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-amber-300 font-mono font-normal">
              {(userXp || 0).toLocaleString()} XP
            </span>
          </h4>
        </div>

        {onOpenLevelsModal && (
          <button
            type="button"
            onClick={onOpenLevelsModal}
            className="tactile-btn text-xs font-medium text-amber-300 hover:text-amber-200 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all"
          >
            Level Perks
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Progress Bar Container */}
      <div className="space-y-1.5 mb-3">
        <div className="flex justify-between text-xs text-white/60 font-mono">
          <span>{xpInCurrentLevel} / {levelSpan} XP</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`h-full rounded-full bg-gradient-to-r ${currentLevel.color} shadow-sm shadow-amber-500/30`}
          />
        </div>
        <div className="flex justify-between items-center text-[11px] text-white/40">
          <span>Current: {currentLevel.title}</span>
          {nextLevel ? (
            <span className="text-amber-400/80 font-medium">
              +{xpRemainingInLevel} XP to Lv.{nextLevel.level} ({nextLevel.title})
            </span>
          ) : (
            <span className="text-amber-400 font-medium flex items-center gap-1">
              <Trophy className="w-3 h-3" /> Max Prestige Tier Reached
            </span>
          )}
        </div>
      </div>

      {/* Current Perks Preview */}
      <div className="pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/70">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{currentLevel.perks[0]}</span>
        </div>
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{currentLevel.perks[1] || 'Community Recognition'}</span>
        </div>
      </div>
    </div>
  );
};
