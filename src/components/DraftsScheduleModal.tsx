import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Modal } from './ui/Modal';
import { FileText, Calendar, Clock, Send, Sparkles } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const DraftsScheduleModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { showToast } = useArsa();
  const [scheduledDate, setScheduledDate] = useState('2026-12-15T18:00');
  const [success, setSuccess] = useState(false);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playSuccess();
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[var(--text-primary)]">Schedule Post Publication</h3>
            <p className="text-xs text-[var(--text-muted)]">Choose the optimal UTC time for audience engagement</p>
          </div>
        </div>

        {success ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center text-xl">
              ✨
            </div>
            <h4 className="text-base font-bold text-[var(--text-primary)]">Post Successfully Scheduled!</h4>
            <p className="text-xs text-[var(--text-secondary)]">Will be published automatically on {scheduledDate}.</p>
          </div>
        ) : (
          <form onSubmit={handleSchedule} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Publication Date & Time (UTC)</label>
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
                className="w-full arsa-input text-xs py-2 px-3 font-mono"
              />
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Peak Engagement Recommendation</span>
              </span>
              <p className="text-xs text-[var(--text-secondary)]">
                Our algorithm indicates Friday at 6:00 PM UTC receives 34% higher critique interaction.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-md"
            >
              <Clock className="w-4 h-4" />
              <span>Confirm Scheduled Publish</span>
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
};
