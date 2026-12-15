import React from 'react';
import { getCurrentMoonPhase } from '../utils/lunarCycle';
import { soundEffects } from '../utils/audioEffects';
import { Moon, Sparkles, X, Compass, Feather, Award, Eye, Flame } from 'lucide-react';

interface MoonPhaseModalProps {
  onClose: () => void;
  onOpenCalligraphy?: () => void;
}

export const MoonPhaseModal: React.FC<MoonPhaseModalProps> = ({ onClose, onOpenCalligraphy }) => {
  const lunar = getCurrentMoonPhase();

  const phases = [
    { name: 'New Moon', emoji: '🌑', desc: 'Plant artistic seeds' },
    { name: 'Waxing Crescent', emoji: '🌒', desc: 'Draft initial lines' },
    { name: 'First Quarter', emoji: '🌓', desc: 'Shape structure & balance' },
    { name: 'Waxing Gibbous', emoji: '🌔', desc: 'Refine details & luster' },
    { name: 'Full Moon', emoji: '🌕', desc: 'Peak creative expression' },
    { name: 'Waning Gibbous', emoji: '🌖', desc: 'Review & mentor peers' },
    { name: 'Third Quarter', emoji: '🌗', desc: 'Distill & edit core craft' },
    { name: 'Waning Crescent', emoji: '🌘', desc: 'Rest & dream new concepts' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#080D1D] border border-purple-400/30 rounded-3xl shadow-2xl p-6 text-white space-y-6 lunar-moon-glow overflow-hidden">
        {/* Background celestial ambient */}
        <div className="absolute -top-16 -right-16 w-56 h-56 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-sky-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 to-sky-400 flex items-center justify-center text-white shadow-md">
              <Moon className="w-5 h-5 fill-white text-white" />
            </div>
            <div>
              <h3 className="font-display font-black text-base sm:text-lg tracking-tight">
                Celestial Moon Ephemeris
              </h3>
              <p className="text-[11px] text-purple-300">Live Lunar Cycle & Nocturnal Studio</p>
            </div>
          </div>
          <button
            onClick={() => {
              soundEffects.playTap(0.85);
              onClose();
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Current Phase Orb */}
        <div className="relative z-10 p-5 rounded-2xl bg-gradient-to-b from-[#121933] to-[#0D1327] border border-purple-400/25 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-purple-900 via-[#1C254A] to-sky-300 flex items-center justify-center shadow-xl shadow-purple-950/60 p-1 shrink-0 animate-lunar-float">
            <div className="w-full h-full rounded-full bg-[#0B1024] flex items-center justify-center border border-sky-300/40">
              <span className="text-4xl filter drop-shadow-[0_0_12px_rgba(255,255,255,0.7)]">{lunar.emoji}</span>
            </div>
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-sky-300 text-[10px] font-black uppercase tracking-wider border border-purple-400/30">
              <Sparkles className="w-3 h-3 text-sky-300 animate-pulse" />
              <span>{lunar.astronomyMood}</span>
            </div>
            <h4 className="font-display font-black text-xl text-white">
              {lunar.phaseName}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              Illumination: <strong className="text-sky-300">{lunar.illumination}%</strong> • Lunar Age: <strong className="text-purple-300">{lunar.ageInDays}d</strong>
            </p>
          </div>
        </div>

        {/* Nocturnal Quote & Prompt */}
        <div className="relative z-10 space-y-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">Tonight's Lunar Inspiration</span>
            <p className="text-xs italic text-slate-200 mt-0.5">"{lunar.nocturnalQuote}"</p>
          </div>

          <div className="pt-2 border-t border-white/10">
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-300">Prompt for Studio Inking</span>
            <p className="text-xs text-slate-300 mt-0.5 font-medium">{lunar.artPrompt}</p>
          </div>
        </div>

        {/* 8-Phases Interactive Grid */}
        <div className="relative z-10 space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">Lunar Cycle Map</span>
          <div className="grid grid-cols-4 gap-2">
            {phases.map((p) => {
              const isCurrent = p.name.toLowerCase().includes(lunar.phaseName.toLowerCase().split(' ')[0]);
              return (
                <div
                  key={p.name}
                  className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                    isCurrent
                      ? 'bg-purple-600/30 border-sky-400 shadow-md shadow-purple-500/20'
                      : 'bg-white/[0.03] border-white/5 opacity-70'
                  }`}
                >
                  <span className="text-xl mb-0.5">{p.emoji}</span>
                  <span className="text-[10px] font-bold leading-tight block text-slate-200">{p.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action button */}
        <div className="relative z-10 flex gap-2 pt-2">
          <button
            onClick={() => {
              soundEffects.playMoonChime();
              onClose();
              if (onOpenCalligraphy) onOpenCalligraphy();
            }}
            className="flex-1 py-3 px-4 rounded-2xl lunar-silver-btn font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg tactile-btn"
          >
            <Feather className="w-4 h-4" />
            <span>Open Moonlit Studio Inks</span>
          </button>
        </div>
      </div>
    </div>
  );
};
