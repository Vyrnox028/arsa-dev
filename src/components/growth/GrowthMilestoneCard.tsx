import React from 'react';
import { motion } from 'motion/react';
import { GrowthMilestone } from '../../types';
import { CheckCircle2, Bot, Calendar, Sparkles, Trophy } from 'lucide-react';
import { ArtistLevelBadge } from '../levels/ArtistLevelBadge';

interface GrowthMilestoneCardProps {
  milestone: GrowthMilestone;
  index: number;
  isLast: boolean;
}

export const GrowthMilestoneCard: React.FC<GrowthMilestoneCardProps> = ({ milestone, index, isLast }) => {
  return (
    <div className="relative flex items-start gap-4 sm:gap-6 group">
      {/* Timeline Node Column */}
      <div className="flex flex-col items-center shrink-0">
        {/* Node Circle */}
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-purple-500/20 border-2 border-amber-500/40 group-hover:border-amber-400 flex items-center justify-center text-base sm:text-lg font-bold text-amber-300 shadow-lg shadow-amber-500/10 z-10 transition-all">
          {index + 1}
        </div>

        {/* Connecting Vertical Line */}
        {!isLast && (
          <div className="w-0.5 flex-1 min-h-[140px] bg-gradient-to-b from-amber-500/40 via-white/10 to-white/5 my-2" />
        )}
      </div>

      {/* Content Card */}
      <motion.div
        whileHover={{ y: -2 }}
        className="flex-1 pb-8"
      >
        <div className="p-5 sm:p-6 rounded-3xl bg-[#0B101E] border border-white/10 hover:border-amber-500/30 shadow-xl space-y-4 transition-all">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {milestone.monthLabel}
                </span>
                <span className="text-xs text-white/40">{milestone.date}</span>
              </div>
              <h4 className="text-lg font-serif font-bold text-white mt-1">
                "{milestone.artworkTitle}"
              </h4>
            </div>

            <div className="flex items-center gap-2">
              <ArtistLevelBadge levelNumber={milestone.artistLevelAtTime} size="xs" />
              {milestone.xpEarnedAtMilestone && (
                <span className="text-xs font-mono font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  +{milestone.xpEarnedAtMilestone} XP
                </span>
              )}
            </div>
          </div>

          {/* Artwork Preview + Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Artwork Thumbnail */}
            <div className="md:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden bg-black/40 border border-white/10">
              <img
                src={milestone.artworkImageUrl}
                alt={milestone.artworkTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Breakthrough Checklist & Artemis Note */}
            <div className="md:col-span-8 space-y-3">
              {/* Key Improvements */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
                  Breakthrough Elements Unlocked
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-white/80">
                  {(milestone.keyImprovements || []).map((imp, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{imp}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Artemis Growth Annotation */}
              {milestone.artemisComment && (
                <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/20 text-xs text-purple-100/90 leading-relaxed italic">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-purple-300 uppercase tracking-wider mb-0.5 not-italic">
                    <Bot className="w-3 h-3 text-purple-400" />
                    Artemis Chronicle Note:
                  </div>
                  "{milestone.artemisComment}"
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
