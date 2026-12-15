import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Modal } from './ui/Modal';
import { Lightbulb, ThumbsUp, Send } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';

export const SuggestIdeaModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playSuccess();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setTitle('');
      setDesc('');
      onClose();
    }, 1600);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-md">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[var(--text-primary)]">Suggest an Idea for ARSA</h3>
            <p className="text-xs text-[var(--text-muted)]">Help shape our platform roadmap with community voting</p>
          </div>
        </div>

        {submitted ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center text-xl">
              💡
            </div>
            <h4 className="text-base font-bold text-[var(--text-primary)]">Idea Submitted Successfully!</h4>
            <p className="text-xs text-[var(--text-secondary)]">Your suggestion is now live on the community roadmap for voting.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Feature Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Real-time collaborative canvas sketching"
                className="w-full arsa-input text-xs py-2 px-3"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">Description & Use Case</label>
              <textarea
                rows={3}
                required
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Explain how this feature would benefit creators..."
                className="w-full arsa-input text-xs p-3 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-white text-xs font-bold flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>Submit to Community Roadmap</span>
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
};
