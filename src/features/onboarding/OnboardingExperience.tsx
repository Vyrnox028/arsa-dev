import React, { useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { ArtworkCategory, UserRoleFocus } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Coins, GraduationCap, Palette, ShoppingBag, Sparkles, X } from 'lucide-react';

const INTEREST_OPTIONS: ArtworkCategory[] = [
  'Digital Art',
  'Calligraphy',
  'Illustration',
  'Painting',
  'Typography',
  '3D Art',
  'Character Design',
  'Animation'
];

export const AdaptiveOnboardingBanner: React.FC = () => {
  const { onboardingState, completeOnboardingIntake, adaptivePrefs, coinsBalance } = useArsa();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [role, setRole] = useState<UserRoleFocus>(adaptivePrefs.userRoleFocus);
  const [interests, setInterests] = useState<ArtworkCategory[]>(adaptivePrefs.interests);

  if (onboardingState.completedIntake) return null;

  const toggleInterest = (cat: ArtworkCategory) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <>
      <div className="arsa-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--border-hover)]">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-[var(--radius-control)] bg-[var(--accent-primary)]/16 border border-[var(--border-hover)] text-[var(--gold-accent)] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                Welcome to Arsa 2.0
              </h3>
              <span className="text-[11px] font-mono font-semibold text-[var(--gold-accent)]">
                · {Math.max(100, coinsBalance)} Arsa Coins ready
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Choose your role and favorite mediums to tailor your moonlit gallery feed.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => completeOnboardingIntake(role, interests)}
          >
            Skip
          </Button>
          <Button size="sm" variant="gold" onClick={() => setIsModalOpen(true)}>
            Personalize Studio
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="How do you spend time on Arsa?"
        subtitle="Seen, heard, rewarded. Choose your focus to shape your home feed."
      >
        <div className="space-y-5">
          {/* 100 Starting Arsa Coins Notice */}
          <div className="p-3 rounded-[var(--radius-control)] bg-[var(--gold-accent)]/12 border border-[var(--gold-accent)]/35 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Coins className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
              <div className="text-xs">
                <span className="font-bold text-[var(--text-primary)]">100 Starting Arsa Coins</span>
                <span className="text-[var(--text-secondary)] ml-1.5">
                  credited to your studio ledger
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[var(--gold-accent)]">+100</span>
          </div>

          {/* Role Selection */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-primary)]">Primary Role</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'artist', title: 'Artist', desc: 'Share creations, request critique, earn coins', icon: Palette },
                { id: 'collector', title: 'Collector', desc: 'Collect works & commission studios', icon: ShoppingBag },
                { id: 'learner', title: 'Learner', desc: 'Explore breakdowns & grow your craft', icon: GraduationCap }
              ].map((item) => {
                const Icon = item.icon;
                const selected = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id as UserRoleFocus)}
                    className={`p-3 rounded-[var(--radius-control)] border text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/16'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:border-[var(--border-hover)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[var(--accent-primary)] mb-1.5" />
                    <div className="text-xs font-bold text-[var(--text-primary)]">{item.title}</div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Discipline Interests */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">Creative Interests</span>
              <span className="text-[11px] text-[var(--text-muted)]">{interests.length} selected</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((cat) => {
                const active = interests.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleInterest(cat)}
                    className={`px-3 py-1.5 rounded-[var(--radius-control)] text-xs font-semibold border cursor-pointer transition-all ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                completeOnboardingIntake(role, interests);
                setIsModalOpen(false);
              }}
            >
              Enter Studio
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export const FeatureTipBanner: React.FC<{
  tipId: string;
  title: string;
  description: string;
}> = ({ tipId, title, description }) => {
  const { onboardingState, dismissFeatureTip } = useArsa();
  if (onboardingState.dismissedTips.includes(tipId)) return null;

  return (
    <div className="rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] px-4 py-3 flex items-start justify-between gap-3">
      <div className="text-xs">
        <span className="font-bold text-[var(--gold-accent)] mr-1.5">Tip</span>
        <span className="font-bold text-[var(--text-primary)] mr-1.5">· {title}</span>
        <span className="text-[var(--text-secondary)]">{description}</span>
      </div>
      <button
        type="button"
        onClick={() => dismissFeatureTip(tipId)}
        aria-label="Dismiss tip"
        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
