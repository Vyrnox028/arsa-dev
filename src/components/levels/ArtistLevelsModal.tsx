import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import {
  X,
  Trophy,
  Sparkles,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Award,
  History,
  Info,
  TrendingUp,
  Flame,
  ArrowRight
} from 'lucide-react';
import { ARTIST_LEVELS } from '../../data/mockData';
import { ArtistLevelBadge } from './ArtistLevelBadge';

interface ArtistLevelsModalProps {
  isOpen?: boolean;
  onClose: () => void;
}

export const ArtistLevelsModal: React.FC<ArtistLevelsModalProps> = ({ isOpen = true, onClose }) => {
  const { userXp, artistLevelInfo, achievements, xpActivities } = useArsa();
  const { currentLevel, nextLevel, progressPercent, xpRemainingInLevel } = artistLevelInfo;

  const [activeTab, setActiveTab] = useState<'levels' | 'achievements' | 'activities' | 'earn'>('levels');

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-[#090E1A] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="relative p-6 sm:p-8 bg-gradient-to-br from-purple-950/40 via-[#0E1528] to-[#090E1A] border-b border-white/10 shrink-0">
            <button
              onClick={onClose}
              className="tactile-btn absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    ARSA ARTIST TIERS
                  </span>
                  <span className="text-xs text-white/50">Ascend through the celestial ranks</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-2">
                  Level {currentLevel.level}: {currentLevel.title}
                </h2>
              </div>

              {/* XP Summary card */}
              <div className="p-3.5 px-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm flex items-center gap-4 shrink-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500/30 to-purple-500/30 flex items-center justify-center text-2xl border border-white/10">
                  {currentLevel.icon}
                </div>
                <div>
                  <div className="text-xs text-white/60">Total Artistic Experience</div>
                  <div className="text-xl font-bold font-mono text-amber-300 flex items-center gap-1">
                    {(userXp || 0).toLocaleString()} <span className="text-xs text-amber-400/80">XP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Level progress bar */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <div className="flex justify-between text-xs text-white/70 mb-2 font-mono">
                <span>Current Tier Progress</span>
                <span>{progressPercent || 0}%</span>
              </div>
              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent || 0}%` }}
                  transition={{ duration: 0.8 }}
                  className={`h-full rounded-full bg-gradient-to-r ${currentLevel.color}`}
                />
              </div>
              <div className="flex justify-between items-center text-xs text-white/50 mt-2">
                <span>Tier Range: {(currentLevel.minXp || 0).toLocaleString()} - {(currentLevel.maxXp || 0).toLocaleString()} XP</span>
                {nextLevel && (
                  <span className="text-amber-300 font-medium">
                    {(xpRemainingInLevel || 0).toLocaleString()} XP to Level {nextLevel.level} ({nextLevel.title})
                  </span>
                )}
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => setActiveTab('levels')}
                className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-2 ${
                  activeTab === 'levels'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                All 7 Artist Levels
              </button>
              <button
                onClick={() => setActiveTab('achievements')}
                className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-2 ${
                  activeTab === 'achievements'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                Achievements ({achievements.filter(a => a.unlocked).length}/{achievements.length})
              </button>
              <button
                onClick={() => setActiveTab('activities')}
                className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-2 ${
                  activeTab === 'activities'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                XP History Log
              </button>
              <button
                onClick={() => setActiveTab('earn')}
                className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-2 ${
                  activeTab === 'earn'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                How to Earn XP
              </button>
            </div>
          </div>

          {/* Modal Body Content */}
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
            {/* TAB: ALL 7 ARTIST LEVELS */}
            {activeTab === 'levels' && (
              <div className="space-y-4">
                <div className="text-sm text-white/60">
                  Every artwork shared, constructive critique provided, and milestone achieved grants XP that unlocks exclusive prestige badges, marketplace perks, and platform privileges.
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ARTIST_LEVELS.map(level => {
                    const isCurrent = currentLevel.level === level.level;
                    const isUnlocked = userXp >= level.minXp;

                    return (
                      <div
                        key={level.level}
                        className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                          isCurrent
                            ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30'
                            : isUnlocked
                            ? 'bg-white/5 border-white/10 hover:border-white/20'
                            : 'bg-white/[0.02] border-white/5 opacity-60'
                        }`}
                      >
                        {isCurrent && (
                          <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-bold tracking-wider uppercase">
                            Your Current Tier
                          </div>
                        )}

                        <div className="flex items-start gap-3.5 mb-3">
                          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl shrink-0">
                            {level.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-white/50">Level {level.level}</span>
                              <ArtistLevelBadge levelNumber={level.level} size="xs" showIcon={false} />
                            </div>
                            <h3 className="text-lg font-serif font-bold text-white mt-0.5">
                              {level.title}
                            </h3>
                            <div className="text-xs text-amber-300 font-mono mt-0.5">
                              {level.minXp.toLocaleString()} - {level.maxXp.toLocaleString()} XP
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-white/70 mb-3 leading-relaxed">
                          {level.description}
                        </p>

                        <div className="space-y-1.5 pt-3 border-t border-white/5">
                          <div className="text-[11px] font-semibold text-white/40 uppercase tracking-wider">
                            Unlocked Perks
                          </div>
                          {level.perks.map((perk, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-white/80">
                              {isUnlocked ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <Lock className="w-3.5 h-3.5 text-white/30 shrink-0" />
                              )}
                              <span>{perk}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: ACHIEVEMENTS */}
            {activeTab === 'achievements' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm text-white/60">
                  <span>Complete creative quests to earn bonus XP & unlock prestige trophies.</span>
                  <span className="font-mono text-amber-300 text-xs">
                    {achievements.filter(a => a.unlocked).length} / {achievements.length} Unlocked
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map(ach => (
                    <div
                      key={ach.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        ach.unlocked
                          ? 'bg-amber-500/5 border-amber-500/30'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shrink-0 ${
                          ach.unlocked
                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                            : 'bg-white/5 border-white/10 text-white/40 grayscale'
                        }`}>
                          {ach.icon}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-serif font-bold text-white">
                              {ach.title}
                            </h4>
                            <span className="text-xs font-mono font-semibold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                              +{ach.xpReward} XP
                            </span>
                          </div>

                          <p className="text-xs text-white/60 mt-1">
                            {ach.description}
                          </p>

                          {/* Progress indicator */}
                          <div className="mt-3 space-y-1">
                            <div className="flex justify-between text-[11px] font-mono text-white/40">
                              <span>Progress</span>
                              <span>{ach.currentProgress} / {ach.maxProgress}</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  ach.unlocked ? 'bg-amber-400' : 'bg-white/30'
                                }`}
                                style={{
                                  width: `${Math.min(100, (ach.currentProgress / ach.maxProgress) * 100)}%`
                                }}
                              />
                            </div>
                          </div>

                          {ach.unlocked && (
                            <div className="mt-2 text-[10px] text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Unlocked on {new Date(ach.unlockedAt || '').toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: XP HISTORY */}
            {activeTab === 'activities' && (
              <div className="space-y-4">
                <div className="text-sm text-white/60">
                  Record of all artistic actions, community reviews, and XP gains registered on your profile.
                </div>

                <div className="space-y-2">
                  {xpActivities.map(act => (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3 hover:bg-white/10 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{act.icon || '✨'}</span>
                        <div>
                          <div className="text-xs font-semibold text-white">
                            {act.action}
                          </div>
                          {act.targetTitle && (
                            <div className="text-[11px] text-white/50 truncate max-w-[200px] sm:max-w-md">
                              "{act.targetTitle}"
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold font-mono text-emerald-400">
                          +{act.xpGained} XP
                        </div>
                        <div className="text-[10px] text-white/40">
                          {new Date(act.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: HOW TO EARN XP */}
            {activeTab === 'earn' && (
              <div className="space-y-4">
                <div className="text-sm text-white/60">
                  Every positive creative contribution on Arsa awards XP to fuel your artist development:
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { action: 'Upload Artwork / Project', xp: '+150 XP', desc: 'Share an original painting, sketch, or piece' },
                    { action: 'Post Critique Room Request', xp: '+150 XP', desc: 'Submit art for constructive community feedback' },
                    { action: 'Give Constructive Critique', xp: '+75 XP', desc: 'Write structured reviews (What works, improve, suggestions)' },
                    { action: 'Receive Helpful Vote', xp: '+50 XP', desc: 'When another artist marks your critique as helpful' },
                    { action: 'Receive Artemis AI Review', xp: '+100 XP', desc: 'Get deep technical evaluation from Goddess Artemis' },
                    { action: 'Daily Inspiration Bonus', xp: '+50 XP', desc: 'Daily creative check-in on the Arsa moon network' },
                    { action: 'Publish Art Book / Tutorial', xp: '+250 XP', desc: 'Compile curated works or multi-step lesson' },
                    { action: 'Growth Milestone Achievement', xp: '+200 XP', desc: 'Reach monthly progression milestones' },
                  ].map((rule, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-semibold text-white">{rule.action}</h4>
                        <p className="text-[11px] text-white/60 mt-0.5">{rule.desc}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold shrink-0">
                        {rule.xp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
