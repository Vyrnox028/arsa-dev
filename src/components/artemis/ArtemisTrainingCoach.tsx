import React, { useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { Post, ArtemisSocraticDiagnosis } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Award,
  RefreshCw,
  Target,
  ArrowRight,
  Eye,
  BookOpen
} from 'lucide-react';

interface ArtemisTrainingCoachProps {
  selectedPost: Post | null;
  customImageUrl?: string | null;
}

export const ArtemisTrainingCoach: React.FC<ArtemisTrainingCoachProps> = ({
  selectedPost,
  customImageUrl
}) => {
  const { currentUser, awardXp, addCustomCoins } = useArsa();

  const [focusAspect, setFocusAspect] = useState('Value Hierarchy & Focal Path');
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<ArtemisSocraticDiagnosis | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const activeImage = customImageUrl || selectedPost?.imageUrl || '';
  const activeTitle = selectedPost?.title || 'Selected Artwork Study';
  const activeCategory = selectedPost?.category || 'Fine Art';

  const handleGenerateChallenge = async () => {
    setIsLoading(true);
    setSelectedOption(null);
    setHasSubmitted(false);
    setShowHint(false);
    soundEffects.playArtemisBowRelease();

    try {
      const response = await fetch('/api/artemis/training-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworkTitle: activeTitle,
          category: activeCategory,
          imageUrl: activeImage,
          artistLevel: currentUser?.role === 'expert' ? 'Master' : 'Artisan',
          focusAspect
        })
      });

      const data = await response.json();
      if (data && data.diagnosis) {
        setDiagnosis(data.diagnosis);
        soundEffects.playArtemisHarp();
      }
    } catch (err) {
      console.error('Error generating diagnostic challenge:', err);
      soundEffects.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (index: number) => {
    if (hasSubmitted) return;
    setSelectedOption(index);
    soundEffects.playTap(1.05);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || !diagnosis || hasSubmitted) return;
    setHasSubmitted(true);

    const isCorrect = selectedOption === diagnosis.correctOptionIndex;
    if (isCorrect) {
      soundEffects.playSuccess();
      awardXp(diagnosis.xpReward || 25, 'Artemis Socratic Eye Training', activeTitle, '🎯');
      addCustomCoins(5, 'Artemis Training Insight Bonus');
    } else {
      soundEffects.playTap(0.9);
      awardXp(10, 'Artemis Training Exploration', activeTitle, '💡');
    }
  };

  return (
    <div className="space-y-5 rounded-3xl bg-[#090F24] border border-indigo-500/25 p-5 sm:p-7 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 text-2xl shadow-inner shrink-0">
            🎯
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-400/25 mb-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Socratic Visual Training Mode</span>
            </div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <span>Artemis Eye Diagnostic Coach</span>
            </h3>
            <p className="text-xs text-purple-200/80">
              Artemis trains your eye by presenting diagnostic questions on real visual fundamentals.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={focusAspect}
            onChange={(e) => setFocusAspect(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-indigo-500/30 text-xs font-semibold text-sky-200 focus:outline-none focus:border-amber-400"
          >
            <option value="Value Hierarchy & Focal Path">Value Hierarchy & Focal Path</option>
            <option value="Lighting Trajectory & Specular Rim">Lighting Trajectory & Specular Rim</option>
            <option value="Lost & Found Edge Hierarchy">Lost & Found Edge Hierarchy</option>
            <option value="Golden Ratio & Dynamic Composition">Golden Ratio & Dynamic Composition</option>
            <option value="Color Temperature & Gamut Balance">Color Temperature & Gamut Balance</option>
            <option value="Brush Velocity & Mark Making">Brush Velocity & Mark Making</option>
          </select>

          <button
            type="button"
            onClick={handleGenerateChallenge}
            disabled={isLoading || !activeImage}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs font-black flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all tactile-btn"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Consulting...</span>
              </>
            ) : (
              <>
                <Target className="w-3.5 h-3.5" />
                <span>{diagnosis ? 'New Challenge' : 'Start Diagnostic'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Target Artwork Preview Card */}
      <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-950/70 border border-indigo-500/20">
        {activeImage ? (
          <img
            src={activeImage}
            alt={activeTitle}
            className="w-16 h-16 rounded-xl object-cover border border-purple-500/30 shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-xs text-purple-400 shrink-0">
            No Image
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-white truncate">{activeTitle}</div>
          <div className="text-[11px] text-purple-300/80">{activeCategory} • Active Subject for Socratic Study</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Focus: {focusAspect}</div>
        </div>
      </div>

      {/* Diagnostic Challenge Area */}
      {!diagnosis && !isLoading && (
        <div className="text-center py-10 px-4 rounded-2xl bg-slate-950/40 border border-dashed border-indigo-500/20 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-purple-500/10 flex items-center justify-center text-amber-300 text-2xl">
            🏹
          </div>
          <h4 className="text-sm font-bold text-white">Ready for your Diagnostic Challenge?</h4>
          <p className="text-xs text-purple-200/70 max-w-md mx-auto">
            Click "Start Diagnostic" above. Artemis will scrutinize your artwork and challenge you to spot critical value structures, focal paths, and edge subtleties.
          </p>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-12 space-y-3">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
          <div className="text-xs font-bold text-purple-200">Artemis is scrutinizing the canvas & formulating your Socratic challenge...</div>
        </div>
      )}

      {diagnosis && !isLoading && (
        <div className="space-y-4 animate-fade-in">
          {/* Question Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#111A3A] to-[#18234D] border border-indigo-500/30 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-amber-300 font-bold uppercase tracking-wider">
              <span>🏹 Socratic Prompt: {diagnosis.focusAspect}</span>
              <span className="flex items-center gap-1 text-sky-300">
                <Award className="w-3 h-3 text-amber-300" />
                +{diagnosis.xpReward} XP
              </span>
            </div>
            <div className="text-sm font-semibold text-white leading-relaxed">
              {diagnosis.question}
            </div>

            {/* Hint Toggle */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:text-sky-200 font-medium transition-colors"
              >
                <Lightbulb className="w-3 h-3 text-amber-300" />
                <span>{showHint ? 'Hide Artemis Hint' : 'Show Artemis Hint (Squint Technique)'}</span>
              </button>
              {showHint && (
                <div className="mt-2 p-3 rounded-xl bg-purple-950/40 border border-purple-500/20 text-xs text-purple-200/90 italic">
                  💡 Hint: {diagnosis.hint}
                </div>
              )}
            </div>
          </div>

          {/* Options Grid */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-sky-400" />
              <span>Select Your Visual Deduction:</span>
            </div>

            {diagnosis.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === diagnosis.correctOptionIndex;
              let btnStyle = 'bg-slate-900/80 border-indigo-500/20 hover:border-indigo-500/50 text-slate-200';

              if (hasSubmitted) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-100 font-bold shadow-md';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-100 font-semibold';
                } else {
                  btnStyle = 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60';
                }
              } else if (isSelected) {
                btnStyle = 'bg-purple-600/30 border-purple-400 text-white font-bold ring-1 ring-purple-400';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-3.5 rounded-2xl border text-xs leading-relaxed transition-all flex items-start gap-3 tactile-btn ${btnStyle}`}
                >
                  <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <div className="flex-1">{option}</div>
                  {hasSubmitted && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                  {hasSubmitted && isSelected && !isCorrect && (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Submit Action */}
          {!hasSubmitted && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black flex items-center gap-2 shadow-lg disabled:opacity-40 transition-all tactile-btn"
              >
                <span>Confirm Deduction</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Result Feedback Banner */}
          {hasSubmitted && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0C142B] to-[#121B3D] border border-indigo-500/30 space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
                {selectedOption === diagnosis.correctOptionIndex ? (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Master Deduction Confirmed! (+{diagnosis.xpReward} XP)</span>
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>Valuable Observation Experience (+10 XP)</span>
                  </span>
                )}
              </div>

              <div className="text-xs text-purple-100/90 leading-relaxed">
                <span className="font-bold text-sky-300">Artemis Master Explanation: </span>
                {diagnosis.masterExplanation}
              </div>

              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/25 text-xs text-amber-200 font-medium flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-amber-300">Takeaway: </span>
                  {diagnosis.learningTakeaway}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleGenerateChallenge}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md tactile-btn"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Next Diagnostic Study</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
