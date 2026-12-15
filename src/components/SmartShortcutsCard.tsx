import React from 'react';
import { useArsa } from '../context/ArsaContext';
import { Sparkles, ArrowRight, Compass } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const SmartShortcutsCard: React.FC = () => {
  const { setActiveTab, setIsCreateModalOpen } = useArsa();

  return (
    <div className="arsa-card p-5 bg-gradient-to-r from-purple-950/50 via-indigo-950/30 to-[var(--bg-elevated)] border border-purple-500/30 space-y-3 relative overflow-hidden">
      <div className="absolute right-3 top-3 text-5xl opacity-10" aria-hidden="true">✨</div>
      <div className="flex items-center gap-2">
        <Compass className="w-4 h-4 text-[var(--accent-primary)] animate-spin-slow" />
        <span className="text-xs font-black uppercase tracking-wider text-[var(--accent-primary)]">What should I do next?</span>
      </div>

      <h3 className="text-sm font-bold text-[var(--text-primary)]">
        Get +150 XP by Submitting an Ink Critique
      </h3>
      <p className="text-xs text-[var(--text-secondary)]">
        Your recent calligraphy draft is ready for mentor review in the Critique Rooms. Share it now to unlock the "Helpful Mentor" badge!
      </p>

      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => {
            soundEffects.playTap(1.1);
            setActiveTab('critique_rooms');
          }}
          className="px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-white text-xs font-bold flex items-center gap-1.5 transition-opacity cursor-pointer shadow-md"
        >
          <span>Open Critique Rooms</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => {
            soundEffects.playTap(1.1);
            setIsCreateModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-xs font-bold transition-colors cursor-pointer border border-[var(--border-subtle)]"
        >
          Post New Artwork
        </button>
      </div>
    </div>
  );
};
