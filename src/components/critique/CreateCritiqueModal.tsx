import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import { ArtworkCategory, CritiqueAspect } from '../../types';
import { X, Sparkles, Image as ImageIcon, Bot, Send } from 'lucide-react';

interface CreateCritiqueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ALL_ASPECTS: CritiqueAspect[] = [
  'Composition',
  'Lighting',
  'Color',
  'Anatomy',
  'Perspective',
  'Style & Mood',
  'Brushwork',
  'Storytelling'
];

export const CreateCritiqueModal: React.FC<CreateCritiqueModalProps> = ({ isOpen, onClose }) => {
  const { submitCritiqueRequest } = useArsa();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState<ArtworkCategory>('Digital Art');
  const [feedbackAspects, setFeedbackAspects] = useState<CritiqueAspect[]>(['Composition', 'Lighting', 'Color']);
  const [specificQuestions, setSpecificQuestions] = useState('');
  const [requestArtemisInstant, setRequestArtemisInstant] = useState(true);

  if (!isOpen) return null;

  const toggleAspect = (aspect: CritiqueAspect) => {
    if (feedbackAspects.includes(aspect)) {
      if (feedbackAspects.length > 1) {
        setFeedbackAspects(feedbackAspects.filter(a => a !== aspect));
      }
    } else {
      if (feedbackAspects.length < 4) {
        setFeedbackAspects([...feedbackAspects, aspect]);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim() || !specificQuestions.trim()) return;

    submitCritiqueRequest({
      title: title.trim(),
      description: description.trim() || specificQuestions.trim(),
      imageUrl: imageUrl.trim(),
      category,
      feedbackAspects,
      specificQuestions: specificQuestions.trim()
    }, requestArtemisInstant);

    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-[#090E1A] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-purple-950/40 via-[#0D1426] to-[#090E1A] border-b border-white/10 flex items-center justify-between shrink-0">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  NEW CRITIQUE ROOM
                </span>
                <span className="text-xs text-amber-300/80 font-mono">+150 XP</span>
              </div>
              <h2 className="text-xl font-serif font-bold text-white">
                Request Constructive Peer & AI Critique
              </h2>
            </div>

            <button
              onClick={onClose}
              className="tactile-btn p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-5">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/80">Artwork Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="E.g., Moonlight Guardian Study"
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Image URL with Quick Presets */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-white/80">Artwork Image URL *</label>
                <button
                  type="button"
                  onClick={() => {
                    import('../../utils/proceduralArt').then(({ generateProceduralArtworkSvg }) => {
                      setImageUrl(generateProceduralArtworkSvg(`critique-${Date.now()}`, 'lunar', title || 'Lunar Study'));
                    });
                  }}
                  className="text-[11px] text-amber-300 hover:underline"
                >
                  Use Demo Canvas
                </button>
              </div>
              <input
                type="text"
                required
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                placeholder="Click Use Demo Canvas or paste image data URL"
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/80">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as ArtworkCategory)}
                className="w-full p-3 rounded-xl bg-[#0F1628] border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
              >
                <option value="Digital Art">Digital Art</option>
                <option value="Calligraphy">Calligraphy</option>
                <option value="Concept Art">Concept Art</option>
                <option value="Traditional Painting">Traditional Painting</option>
                <option value="Illustration">Illustration</option>
                <option value="3D Art">3D Art</option>
                <option value="Sketch / Study">Sketch / Study</option>
              </select>
            </div>

            {/* Specific Question */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/80">
                What specific feedback are you seeking? *
              </label>
              <textarea
                required
                value={specificQuestions}
                onChange={e => setSpecificQuestions(e.target.value)}
                rows={3}
                placeholder="E.g., I'm struggling with the key lighting on the character's facial planes. How can I increase depth without making the background noisy?"
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Select 1-4 Aspects */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-white/80">
                <label className="font-semibold">Feedback Dimensions (Choose 1 - 4):</label>
                <span className="font-mono text-amber-300">{feedbackAspects.length}/4 selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_ASPECTS.map(aspect => {
                  const isSelected = feedbackAspects.includes(aspect);
                  return (
                    <button
                      key={aspect}
                      type="button"
                      onClick={() => toggleAspect(aspect)}
                      className={`tactile-btn px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                          : 'bg-white/5 text-white/60 border-white/10 hover:text-white'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}{aspect}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Artemis AI review checkbox */}
            <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-300">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Generate Instant Artemis AI Review</div>
                  <div className="text-[11px] text-purple-200/60">Goddess of the Moon will provide initial technical breakdown</div>
                </div>
              </div>

              <input
                type="checkbox"
                checked={requestArtemisInstant}
                onChange={e => setRequestArtemisInstant(e.target.checked)}
                className="w-5 h-5 accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Submit */}
            <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn px-4 py-2 rounded-xl text-xs text-white/70 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="tactile-btn px-6 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/30 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Open Critique Room (+150 XP)
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
