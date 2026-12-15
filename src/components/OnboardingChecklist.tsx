import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { CheckCircle2, Circle, Sparkles, Trophy } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const OnboardingChecklist: React.FC = () => {
  const { setIsCreateModalOpen, setActiveTab } = useArsa();
  const [tasks, setTasks] = useState([
    { id: 't1', title: 'Post your first artwork', completed: true, action: () => setIsCreateModalOpen(true) },
    { id: 't2', title: 'Give peer feedback on a critique', completed: false, action: () => setActiveTab('critique_rooms') },
    { id: 't3', title: 'Claim first Arsa Coins bonus', completed: true, action: () => setActiveTab('rewards') },
    { id: 't4', title: 'Customise your studio theme', completed: false, action: () => setActiveTab('settings') }
  ]);

  const completedCount = tasks.filter(t => t.completed).length;
  const pct = Math.round((completedCount / tasks.length) * 100);

  const toggleTask = (id: string) => {
    soundEffects.playSuccess();
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="arsa-card p-5 bg-gradient-to-br from-amber-950/40 via-purple-950/30 to-[var(--bg-elevated)] border border-amber-500/30 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
            {pct}%
          </div>
          <div>
            <h3 className="text-sm font-black text-[var(--text-primary)]">New Creator Checklist</h3>
            <p className="text-xs text-[var(--text-muted)]">{completedCount} of {tasks.length} milestones unlocked</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold flex items-center gap-1">
          <Trophy className="w-3 h-3" />
          <span>+200 XP Reward</span>
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
        <div className="h-full bg-gradient-to-r from-amber-500 to-purple-500 transition-all duration-500 rounded-full" style={{ width: `${pct}%` }} />
      </div>

      <div className="space-y-2">
        {tasks.map(task => (
          <div
            key={task.id}
            onClick={() => toggleTask(task.id)}
            className={`p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
              task.completed
                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                : 'bg-[var(--surface-subtle)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-amber-500/50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {task.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />}
              <span className={`text-xs font-bold ${task.completed ? 'line-through opacity-80' : ''}`}>{task.title}</span>
            </div>
            {!task.completed && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  soundEffects.playTap(1.0);
                  task.action();
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-white text-[10px] font-bold hover:opacity-90"
              >
                Start
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
