import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import { BeforeAfterComparison } from './BeforeAfterComparison';
import { GrowthMilestoneCard } from './GrowthMilestoneCard';
import {
  Sparkles,
  TrendingUp,
  Bot,
  Plus,
  X,
  Calendar,
  Layers,
  Award,
  RefreshCw,
  Target,
  Compass
} from 'lucide-react';
import { XpProgressBar } from '../levels/XpProgressBar';

interface GrowthJourneyViewProps {
  onOpenLevelsModal?: () => void;
}

export const GrowthJourneyView: React.FC<GrowthJourneyViewProps> = ({ onOpenLevelsModal }) => {
  const {
    currentUser,
    growthMilestones,
    growthComparisons,
    growthComparison,
    artistGrowthSummary,
    artemisGrowthSummary,
    addGrowthMilestone,
    generateArtemisGrowthSynthesis,
    refreshArtemisGrowthSynthesis
  } = useArsa();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // Safe Fallbacks
  const safeComparisons = Array.isArray(growthComparisons) && growthComparisons.length > 0
    ? growthComparisons
    : (growthComparison ? [growthComparison] : []);

  const safeMilestones = Array.isArray(growthMilestones) ? growthMilestones : [];
  const safeSynthesis = artemisGrowthSummary || artistGrowthSummary?.artemisGrowthSynthesis ||
    "Your artistic trajectory shows remarkable leaps in dynamic chiaroscuro, unified value hierarchies, and emotive stroke confidence.";

  // New Milestone Form State
  const [artworkTitle, setArtworkTitle] = useState('');
  const [monthLabel, setMonthLabel] = useState('Month 7 (Current)');
  const [artworkImageUrl, setArtworkImageUrl] = useState('');
  const [improvements, setImprovements] = useState('');
  const [artemisComment, setArtemisComment] = useState('');

  const handleSynthesize = async () => {
    setIsSynthesizing(true);
    if (typeof generateArtemisGrowthSynthesis === 'function') {
      await generateArtemisGrowthSynthesis();
    } else if (typeof refreshArtemisGrowthSynthesis === 'function') {
      await refreshArtemisGrowthSynthesis();
    }
    setIsSynthesizing(false);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artworkTitle.trim() || !artworkImageUrl.trim()) return;

    const improvementList = improvements
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    addGrowthMilestone({
      artworkTitle: artworkTitle.trim(),
      monthLabel: monthLabel.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      artworkImageUrl: artworkImageUrl.trim(),
      artistLevelAtTime: 3,
      keyImprovements: improvementList.length > 0 ? improvementList : ['Expanded atmospheric perspective', 'Refined tonal range'],
      artemisComment: artemisComment.trim() || 'A powerful breakthrough in rendering finesse and composition clarity.'
    });

    setArtworkTitle('');
    setArtworkImageUrl('');
    setImprovements('');
    setArtemisComment('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="min-h-screen py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* Top Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-[#0D1428] via-[#090E1A] to-[#070B16] border border-white/10 shadow-2xl overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              ARTISTIC CHRONICLE & PROGRESSION
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              Arsa Growth Journey
            </h1>
            <p className="text-sm sm:text-base text-white/70 leading-relaxed">
              Track your artistic evolution over time. Compare your earliest foundation studies with your current masterpieces, witness breakthroughs in anatomy and lighting, and receive synthesis reports guided by Artemis AI.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="tactile-btn px-5 py-3 rounded-2xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Record Milestone (+200 XP)
            </button>
            <button
              onClick={handleSynthesize}
              disabled={isSynthesizing}
              className="tactile-btn px-5 py-3 rounded-2xl font-bold text-xs bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSynthesizing ? 'animate-spin' : ''}`} />
              {isSynthesizing ? 'Synthesizing...' : 'Synthesize Growth Insights'}
            </button>
          </div>
        </div>
      </div>

      {/* Artemis AI Growth Synthesis Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-950/40 via-[#0F162B] to-[#0A0F1E] border border-purple-500/30 shadow-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shadow-md">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Artemis AI Comprehensive Growth Synthesis
              </div>
              <h3 className="text-lg font-serif font-bold text-white">
                Artistic Trajectory & Breakthrough Velocity
              </h3>
            </div>
          </div>

          <div className="text-xs text-white/50 font-mono">
            {safeMilestones.length} Milestones Recorded • Level 3 Ascendant
          </div>
        </div>

        {/* Synthesis Text */}
        <p className="text-sm text-purple-100/90 leading-relaxed italic bg-black/25 p-4 sm:p-5 rounded-2xl border border-purple-500/20">
          "{safeSynthesis}"
        </p>

        {/* Trajectory Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[11px] text-white/50">Core Strength Shift</div>
              <div className="text-xs font-bold text-white">Dynamic Contrast (+75%)</div>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
            <Target className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="text-[11px] text-white/50">Next Artemis Target</div>
              <div className="text-xs font-bold text-white">Color Temperature Balance</div>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
            <Award className="w-5 h-5 text-purple-400 shrink-0" />
            <div>
              <div className="text-[11px] text-white/50">Style Consistency</div>
              <div className="text-xs font-bold text-white">Celestial Neo-Surrealism</div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION: BEFORE & AFTER VISUAL TRANSFORMATION SLIDERS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              Before & After Progression Comparisons
            </h2>
            <p className="text-xs text-white/60">
              Slide horizontally across the canvas to observe real-time improvements in technical rendering and composition.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {safeComparisons.map((comp, idx) => (
            <BeforeAfterComparison key={comp.id || `comp_${idx}`} comparison={comp} />
          ))}
        </div>
      </div>

      {/* SECTION: CHRONOLOGICAL EVOLUTION TIMELINE */}
      <div className="space-y-6 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-purple-400" />
              Chronological Portfolio Milestones
            </h2>
            <p className="text-xs text-white/60">
              A historical chronicle mapping key creative leaps and Artemis mentor evaluations.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="tactile-btn text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Milestone
          </button>
        </div>

        {/* Timeline List */}
        <div className="space-y-0 pl-2 sm:pl-4">
          {safeMilestones.map((milestone, index) => (
            <GrowthMilestoneCard
              key={milestone.id || `milestone_${index}`}
              milestone={milestone}
              index={index}
              isLast={index === safeMilestones.length - 1}
            />
          ))}
        </div>
      </div>

      {/* MODAL: ADD GROWTH MILESTONE */}
      {isAddModalOpen && (
        <AnimatePresence>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl bg-[#090E1A] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-full">
                    +200 XP MILESTONE
                  </span>
                  <h3 className="text-xl font-serif font-bold text-white mt-1">
                    Record New Portfolio Milestone
                  </h3>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddMilestone} className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-white/80">Artwork Title *</label>
                  <input
                    type="text"
                    required
                    value={artworkTitle}
                    onChange={e => setArtworkTitle(e.target.value)}
                    placeholder="E.g., Moonlight Sanctuary Overlook"
                    className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-white/80">Timeline Stage Label *</label>
                  <input
                    type="text"
                    required
                    value={monthLabel}
                    onChange={e => setMonthLabel(e.target.value)}
                    placeholder="E.g., Month 7 (Breakthrough)"
                    className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center">
                    <label className="font-semibold text-white/80">Artwork Image URL *</label>
                    <button
                      type="button"
                      onClick={() => {
                        import('../../utils/proceduralArt').then(({ generateProceduralArtworkSvg }) => {
                          setArtworkImageUrl(generateProceduralArtworkSvg(`milestone-${Date.now()}`, 'cosmic', artworkTitle || 'Milestone'));
                        });
                      }}
                      className="text-[11px] text-amber-300 hover:underline"
                    >
                      Use Demo Image
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={artworkImageUrl}
                    onChange={e => setArtworkImageUrl(e.target.value)}
                    placeholder="Click Use Demo Image or paste image data URL"
                    className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-white/80">
                    Breakthrough Improvements (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={improvements}
                    onChange={e => setImprovements(e.target.value)}
                    placeholder="Refined atmospheric lighting&#10;Complex fabric folds rendered accurately&#10;Harmonious dual-tone color palette"
                    className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-white/80">
                    Personal Reflection / Artemis Note
                  </label>
                  <textarea
                    rows={2}
                    value={artemisComment}
                    onChange={e => setArtemisComment(e.target.value)}
                    placeholder="First time feeling confident with dynamic light bounces in low-key lighting."
                    className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="tactile-btn px-4 py-2 rounded-xl text-white/60 hover:bg-white/10"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="tactile-btn px-6 py-2.5 rounded-xl font-bold bg-amber-500 text-black hover:bg-amber-400 shadow-lg shadow-amber-500/20"
                  >
                    Save Milestone (+200 XP)
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </AnimatePresence>
      )}
    </div>
  );
};
