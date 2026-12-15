import React, { useState } from 'react';
import { BarChart2, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const PollsSection: React.FC = () => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasVoted, setHasVoted] = useState(false);

  const poll = {
    question: 'Which lighting aesthetic creates a stronger mood for traditional calligraphy?',
    options: [
      { id: 0, text: 'Warm Amber Lantern Glow', votes: 142, pct: 58 },
      { id: 1, text: 'Cool Lunar Moonlight & Indigo Shadows', votes: 78, pct: 32 },
      { id: 2, text: 'High-Contrast Studio Daylight', votes: 25, pct: 10 }
    ],
    totalVotes: 245
  };

  const handleVote = (id: number) => {
    soundEffects.playSuccess();
    setSelectedOption(id);
    setHasVoted(true);
  };

  return (
    <div className="arsa-card p-5 border border-purple-500/30 bg-gradient-to-br from-purple-950/30 via-indigo-950/20 to-[var(--bg-elevated)] space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-black uppercase tracking-wider text-purple-300">Creator Poll & Quick Input</span>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
          {poll.totalVotes} votes
        </span>
      </div>

      <h3 className="text-sm font-bold text-[var(--text-primary)]">{poll.question}</h3>

      <div className="space-y-2.5">
        {poll.options.map(opt => {
          const isSelected = selectedOption === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => !hasVoted && handleVote(opt.id)}
              disabled={hasVoted}
              className={`w-full p-3 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                isSelected
                  ? 'border-purple-500 bg-purple-500/20 text-[var(--text-primary)] font-bold'
                  : hasVoted
                  ? 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                  : 'border-[var(--border-subtle)] hover:border-purple-500/50 bg-[var(--surface-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {hasVoted && (
                <div
                  className="absolute inset-0 bg-purple-500/15 transition-all duration-700"
                  style={{ width: `${opt.pct}%` }}
                />
              )}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs flex items-center gap-2">
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
                  {opt.text}
                </span>
                {hasVoted && <span className="text-xs font-mono font-bold text-purple-300">{opt.pct}%</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
