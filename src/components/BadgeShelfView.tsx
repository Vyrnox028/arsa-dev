import React from 'react';
import { useArsa } from '../context/ArsaContext';
import { Award, Lock, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const BadgeShelfView: React.FC = () => {
  const { userXp, artistLevelInfo, achievements } = useArsa();

  const badges = [
    { id: 'b_1', title: 'Lunar Vanguard', desc: 'Reached Level 3 Royal Artisan', icon: '🌙', unlocked: true, progress: 100 },
    { id: 'b_2', title: 'Helpful Mentor', desc: 'Provided 10 structured peer critiques', icon: '⭐', unlocked: true, progress: 100 },
    { id: 'b_3', title: 'Coin Master', desc: 'Accumulated over 500 Arsa Coins', icon: '🪙', unlocked: true, progress: 100 },
    { id: 'b_4', title: 'Calligraphy Maestro', desc: 'Published 5 ink studio masterworks', icon: '✒️', unlocked: false, progress: 60 },
    { id: 'b_5', title: 'Expert Reviewer', desc: 'Completed 5 verified expert mentorships', icon: '🏛️', unlocked: false, progress: 20 },
    { id: 'b_6', title: 'Community Champion', desc: 'Won 1st place in a weekly guild challenge', icon: '🏆', unlocked: false, progress: 0 }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="arsa-card p-6 sm:p-8 bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-slate-900 border border-[var(--border-subtle)] space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5" />
          <span>Artist Badge Shelf & Rank Progress</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-display">Hall of Honors & Achievements</h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl">
          Showcase your earned insignia, track rank advancement toward Master Artisan, and follow recommended steps to unlock new titles.
        </p>

        {/* Level Progress Bar */}
        <div className="p-4 rounded-2xl bg-black/40 border border-amber-500/30 space-y-2 mt-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-amber-300">Current Rank: {artistLevelInfo.title}</span>
            <span className="text-[var(--text-muted)] font-mono">{userXp} / {artistLevelInfo.nextXp} XP</span>
          </div>
          <div className="w-full h-3 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-purple-500 transition-all duration-500 rounded-full"
              style={{ width: `${Math.min(100, (userXp / artistLevelInfo.nextXp) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 pt-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Next milestone: Post 1 artwork and give 2 peer critiques to gain +150 XP!</span>
          </p>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {badges.map(b => (
          <div
            key={b.id}
            onClick={() => soundEffects.playTap(1.0)}
            className={`arsa-card p-5 space-y-3 border transition-all cursor-pointer relative overflow-hidden ${
              b.unlocked
                ? 'bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--surface-subtle)] border-amber-500/30 hover:border-amber-500 shadow-sm'
                : 'bg-[var(--bg-elevated)]/40 border-[var(--border-subtle)] opacity-80 hover:opacity-100'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[var(--surface-subtle)] flex items-center justify-center text-2xl shadow-inner">
                {b.icon}
              </div>
              {b.unlocked ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Unlocked</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-[var(--surface-subtle)] text-[var(--text-muted)] text-[10px] font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>{b.progress}%</span>
                </span>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{b.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{b.desc}</p>
            </div>

            {!b.unlocked && (
              <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden mt-2">
                <div className="h-full bg-[var(--accent-primary)] rounded-full" style={{ width: `${b.progress}%` }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
