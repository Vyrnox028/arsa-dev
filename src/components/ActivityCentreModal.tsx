import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Modal } from './ui/Modal';
import { Bell, Heart, MessageSquare, Award, UserPlus, Gift, CheckCheck } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

interface ActivityItem {
  id: string;
  type: 'like' | 'feedback' | 'offer' | 'reward' | 'follow';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

export const ActivityCentreModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [filter, setFilter] = useState<'all' | 'likes' | 'rewards' | 'follows'>('all');
  const [activities, setActivities] = useState<ActivityItem[]>([
    { id: 'act_1', type: 'reward', title: 'Daily Lunar Bonus Claimed', description: 'Earned 10 Arsa Coins and 50 XP for daily check-in.', timestamp: '10m ago', read: false },
    { id: 'act_2', type: 'like', title: 'New Like on Celestial Plate', description: 'Artist @AaravArt liked your digital calligraphy submission.', timestamp: '2h ago', read: false },
    { id: 'act_3', type: 'feedback', title: 'Structured Critique Received', description: 'Mentor @DrDev evaluated your lighting and composition score (9.4/10).', timestamp: '5h ago', read: true },
    { id: 'act_4', type: 'follow', title: 'New Follower', description: 'Calligraphy Master @MayaCalli started following your studio.', timestamp: '1d ago', read: true },
    { id: 'act_5', type: 'offer', title: 'Artwork Purchase Offer', description: 'A collector offered 250 Arsa Coins for your Moonlit Lotus print.', timestamp: '2d ago', read: true }
  ]);

  const markAllRead = () => {
    soundEffects.playTap(1.1);
    setActivities(prev => prev.map(a => ({ ...a, read: true })));
  };

  const filtered = activities.filter(a => {
    if (filter === 'likes') return a.type === 'like';
    if (filter === 'rewards') return a.type === 'reward' || a.type === 'offer';
    if (filter === 'follows') return a.type === 'follow';
    return true;
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-xl">
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/15 flex items-center justify-center text-[var(--accent-primary)]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[var(--text-primary)]">Activity Centre</h3>
              <p className="text-xs text-[var(--text-muted)]">Real-time timeline of studio interactions & rewards</p>
            </div>
          </div>
          <button
            onClick={markAllRead}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Mark all read</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['all', 'likes', 'rewards', 'follows'] as const).map(f => (
            <button
              key={f}
              onClick={() => {
                soundEffects.playTap(1.0);
                setFilter(f);
              }}
              className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all cursor-pointer ${
                filter === f
                  ? 'bg-[var(--accent-primary)] text-white shadow-md'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Timeline List */}
        <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)]">
              No recent activity in this category.
            </div>
          ) : (
            filtered.map(item => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                  item.read
                    ? 'bg-[var(--bg-elevated)]/40 border-[var(--border-subtle)]'
                    : 'bg-[var(--accent-primary)]/5 border-[var(--accent-primary)]/30 shadow-sm'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${
                  item.type === 'like' ? 'bg-pink-500/15 text-pink-500' :
                  item.type === 'reward' ? 'bg-amber-500/15 text-amber-500' :
                  item.type === 'feedback' ? 'bg-purple-500/15 text-purple-500' :
                  item.type === 'follow' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-blue-500/15 text-blue-500'
                }`}>
                  {item.type === 'like' ? <Heart className="w-4 h-4" /> :
                   item.type === 'reward' ? <Award className="w-4 h-4" /> :
                   item.type === 'feedback' ? <MessageSquare className="w-4 h-4" /> :
                   item.type === 'follow' ? <UserPlus className="w-4 h-4" /> : <Gift className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">{item.title}</h4>
                    <span className="text-[10px] text-[var(--text-muted)] shrink-0">{item.timestamp}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
