import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import { CritiqueRequest, CritiqueAspect } from '../../types';
import {
  X,
  Bot,
  Sparkles,
  ThumbsUp,
  MessageSquare,
  Send,
  Star,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  ShieldCheck,
  User,
  Share2,
  RefreshCw
} from 'lucide-react';
import { ArtistLevelBadge } from '../levels/ArtistLevelBadge';

interface CritiqueDetailModalProps {
  requestId: string;
  onClose: () => void;
}

export const CritiqueDetailModal: React.FC<CritiqueDetailModalProps> = ({ requestId, onClose }) => {
  const {
    currentUser,
    critiqueRequests,
    structuredCritiques,
    submitStructuredCritique,
    toggleHelpfulCritique,
    replyToCritique,
    requestArtemisCritiqueForRequest
  } = useArsa();

  const request = critiqueRequests.find(r => r.id === requestId);
  const critiques = structuredCritiques[requestId] || [];

  const [isRequestingArtemis, setIsRequestingArtemis] = useState(false);
  const [showCritiqueForm, setShowCritiqueForm] = useState(false);

  // Critique Form State
  const [whatWorks, setWhatWorks] = useState('');
  const [whatCouldImprove, setWhatCouldImprove] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [ratings, setRatings] = useState<Record<string, number>>({
    Composition: 4.5,
    Lighting: 4.0,
    Color: 4.5
  });

  // Reply Composer State
  const [replyingCritiqueId, setReplyingCritiqueId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  if (!request) return null;

  const handleRequestArtemis = async () => {
    setIsRequestingArtemis(true);
    await requestArtemisCritiqueForRequest(request.id);
    setIsRequestingArtemis(false);
  };

  const handleSubmitCritique = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatWorks.trim() || !whatCouldImprove.trim() || !suggestion.trim()) return;

    submitStructuredCritique(request.id, {
      whatWorks: whatWorks.trim(),
      whatCouldImprove: whatCouldImprove.trim(),
      suggestion: suggestion.trim(),
      aspectRatings: ratings
    });

    setWhatWorks('');
    setWhatCouldImprove('');
    setSuggestion('');
    setShowCritiqueForm(false);
  };

  const handleSendReply = (critiqueId: string) => {
    if (!replyContent.trim()) return;
    const isArtist = currentUser?.uid === request.artistId;
    replyToCritique(request.id, critiqueId, replyContent, isArtist);
    setReplyContent('');
    setReplyingCritiqueId(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-5xl bg-[#090E1A] border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Top Bar */}
          <div className="p-4 sm:p-5 bg-[#0D1426] border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                CRITIQUE ROOM
              </div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-white truncate max-w-[200px] sm:max-w-md">
                {request.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="tactile-btn p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Container */}
          <div className="p-4 sm:p-6 md:p-8 overflow-y-auto flex-1 space-y-8">
            {/* Split Header: Artwork + Overview Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Artwork View */}
              <div className="lg:col-span-6 space-y-3">
                <div className="relative rounded-2xl overflow-hidden bg-black/60 border border-white/10 shadow-2xl group max-h-[460px] flex items-center justify-center">
                  <img
                    src={request.imageUrl}
                    alt={request.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto max-h-[460px] object-contain"
                  />
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-black/70 backdrop-blur-md text-[11px] text-white/80 border border-white/10">
                    Category: {request.category}
                  </div>
                </div>

                {/* Feedback Aspect Tags */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs font-semibold text-white/60 mb-2">
                    FOCUS CRITIQUE DIMENSIONS:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(request.feedbackAspects || []).map((aspect, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 rounded-lg text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-200"
                      >
                        🎯 {aspect}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Artist Request & Intent */}
              <div className="lg:col-span-6 space-y-4">
                {/* Artist Info */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={request.artistAvatar}
                      alt={request.artistDisplayName}
                      className="w-11 h-11 rounded-full object-cover border-2 border-amber-500/30"
                    />
                    <div>
                      <div className="text-sm font-bold text-white">
                        {request.artistDisplayName}
                      </div>
                      <div className="text-xs text-white/50">
                        @{request.artistUsername} • Posted {new Date(request.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <ArtistLevelBadge levelNumber={request.artistLevel} size="sm" />
                </div>

                {/* Specific Questions / Description */}
                <div className="p-5 rounded-2xl bg-[#0E162B] border border-amber-500/20 shadow-lg space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-400" />
                    Artist's Questions for the Room
                  </div>
                  <p className="text-sm text-white/90 leading-relaxed italic bg-black/20 p-3.5 rounded-xl border border-white/5">
                    "{request.specificQuestions || request.description}"
                  </p>
                  {request.description && request.description !== request.specificQuestions && (
                    <div className="text-xs text-white/60 pt-1">
                      <span className="font-semibold text-white/80">Artwork Context:</span> {request.description}
                    </div>
                  )}
                </div>

                {/* Artemis Review Trigger Banner */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/50 via-[#131B34] to-[#0A1020] border border-purple-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-serif font-bold text-white">
                        Artemis AI Divine Evaluation
                      </h4>
                      <p className="text-xs text-purple-200/70">
                        Deep technical multi-aspect critique generated by Moon Goddess AI.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestArtemis}
                    disabled={isRequestingArtemis}
                    className="tactile-btn px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 flex items-center gap-2 shrink-0 disabled:opacity-50"
                  >
                    {isRequestingArtemis ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Analyzing Artwork...
                      </>
                    ) : request.artemisReviewed ? (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        Re-evaluate with Artemis
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        Request Artemis Review
                      </>
                    )}
                  </button>
                </div>

                {/* Provide Critique Button */}
                <button
                  type="button"
                  onClick={() => setShowCritiqueForm(!showCritiqueForm)}
                  className="tactile-btn w-full py-3.5 rounded-2xl font-semibold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  {showCritiqueForm ? 'Hide Critique Form' : 'Write Structured Critique (+75 XP & Coins)'}
                </button>
              </div>
            </div>

            {/* FORM: WRITE STRUCTURED CRITIQUE */}
            {showCritiqueForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleSubmitCritique}
                className="p-6 rounded-3xl bg-[#0C1326] border border-amber-500/30 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    Structured Critique Format
                  </h3>
                  <span className="text-xs text-amber-300 font-mono bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                    +75 XP upon submission
                  </span>
                </div>

                <p className="text-xs text-white/60">
                  Constructive feedback is the heartbeat of Arsa. Break your feedback into three clear sections to help the artist progress with confidence.
                </p>

                {/* 1. What Works */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    1. What Works (Strengths & Highlights)
                  </label>
                  <textarea
                    required
                    value={whatWorks}
                    onChange={e => setWhatWorks(e.target.value)}
                    rows={2}
                    placeholder="E.g., The atmospheric lighting and rim glow on the character silhouette create captivating depth..."
                    className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:border-emerald-400 focus:outline-none placeholder-white/30"
                  />
                </div>

                {/* 2. What Could Improve */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    2. What Could Improve (Constructive Technical Critique)
                  </label>
                  <textarea
                    required
                    value={whatCouldImprove}
                    onChange={e => setWhatCouldImprove(e.target.value)}
                    rows={2}
                    placeholder="E.g., The midground values compete with the focal element. The perspective on the ground plane feels slightly flat..."
                    className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none placeholder-white/30"
                  />
                </div>

                {/* 3. Actionable Suggestion */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" />
                    3. Actionable Suggestion / Next Steps
                  </label>
                  <textarea
                    required
                    value={suggestion}
                    onChange={e => setSuggestion(e.target.value)}
                    rows={2}
                    placeholder="E.g., Try adding a 10% atmospheric glaze over the background trees and pushing specular highlights on the visor..."
                    className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white text-xs focus:border-purple-400 focus:outline-none placeholder-white/30"
                  />
                </div>

                {/* Aspect Ratings Sliders */}
                <div className="pt-3 border-t border-white/10 space-y-3">
                  <div className="text-xs font-semibold text-white/70">
                    Rate Technical Aspects (1.0 to 5.0):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {(request.feedbackAspects || []).slice(0, 3).map((aspect, i) => (
                      <div key={i} className="p-3 rounded-xl bg-black/30 border border-white/5 space-y-1">
                        <div className="flex justify-between text-xs text-white/80 font-medium">
                          <span>{aspect}</span>
                          <span className="text-amber-300 font-mono font-bold">
                            {ratings[aspect] || 4.5} ★
                          </span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="0.5"
                          value={ratings[aspect] || 4.5}
                          onChange={e => setRatings({ ...ratings, [aspect]: parseFloat(e.target.value) })}
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit button */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCritiqueForm(false)}
                    className="tactile-btn px-4 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-white/70"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="tactile-btn px-6 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/30 flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Critique (+75 XP)
                  </button>
                </div>
              </motion.form>
            )}

            {/* CRITIQUES FEED (ARTEMIS AI + COMMUNITY PEER REVIEWS) */}
            <div className="space-y-6 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-amber-400" />
                  Critique Room Reviews ({critiques.length})
                </h3>
                <span className="text-xs text-white/50">
                  {critiques.filter(c => c.isArtemisReview).length > 0 && '⚡ Artemis AI Included'}
                </span>
              </div>

              {critiques.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-center space-y-3">
                  <MessageSquare className="w-8 h-8 text-white/30 mx-auto" />
                  <div className="text-sm font-semibold text-white">No critiques in this room yet.</div>
                  <p className="text-xs text-white/50 max-w-md mx-auto">
                    Be the first artist to provide a structured breakdown or trigger the Artemis AI review to spark constructive growth!
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {critiques.map(critique => (
                    <div
                      key={critique.id}
                      className={`p-6 rounded-3xl border transition-all ${
                        critique.isArtemisReview
                          ? 'bg-gradient-to-br from-purple-950/30 via-[#0F162A] to-[#090E1A] border-purple-500/40 shadow-xl shadow-purple-950/30'
                          : 'bg-[#0B101E] border-white/10 shadow-lg'
                      }`}
                    >
                      {/* Critique Author Header */}
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={critique.authorAvatar}
                            alt={critique.authorDisplayName}
                            className={`w-10 h-10 rounded-full object-cover border-2 ${
                              critique.isArtemisReview ? 'border-purple-400 shadow-sm shadow-purple-400/50' : 'border-white/10'
                            }`}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white flex items-center gap-1.5">
                                {critique.authorDisplayName}
                                {critique.isArtemisReview && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/30 text-purple-300 border border-purple-400/30 flex items-center gap-1">
                                    <Bot className="w-3 h-3" /> ARTEMIS AI
                                  </span>
                                )}
                              </span>
                            </div>
                            <div className="text-xs text-white/50">
                              @{critique.authorUsername} • {new Date(critique.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        <ArtistLevelBadge levelNumber={critique.authorLevel} size="xs" />
                      </div>

                      {/* 3-Part Structured Feedback */}
                      <div className="space-y-3.5 bg-black/20 p-4 sm:p-5 rounded-2xl border border-white/5">
                        {/* What Works */}
                        <div>
                          <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            What Works Well
                          </div>
                          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                            {critique.whatWorks}
                          </p>
                        </div>

                        {/* What Could Improve */}
                        <div>
                          <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            What Could Improve
                          </div>
                          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                            {critique.whatCouldImprove}
                          </p>
                        </div>

                        {/* Suggestion */}
                        <div>
                          <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5 mb-1">
                            <Lightbulb className="w-3.5 h-3.5" />
                            Concrete Actionable Suggestion
                          </div>
                          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                            {critique.suggestion}
                          </p>
                        </div>

                        {/* Artemis 3-Step Action Roadmap (If present) */}
                        {critique.artemisNextStep && (
                          <div className="mt-3 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                            <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5 mb-1">
                              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                              Artemis Divine Action Roadmap
                            </div>
                            <p className="text-xs text-purple-100 font-mono leading-relaxed">
                              {critique.artemisNextStep}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Aspect Ratings Badges */}
                      {critique.aspectRatings && Object.keys(critique.aspectRatings).length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-white/5">
                          {Object.entries(critique.aspectRatings).map(([key, val]) => (
                            <span
                              key={key}
                              className="px-2.5 py-1 rounded-lg text-xs bg-white/5 border border-white/10 text-white/80 flex items-center gap-1.5"
                            >
                              <span className="text-white/50">{key}:</span>
                              <span className="text-amber-300 font-bold font-mono">{val} ★</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer Actions: Helpful Vote + Reply */}
                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => toggleHelpfulCritique(request.id, critique.id)}
                          className={`tactile-btn px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            critique.helpfulUserIds?.includes(currentUser?.uid || '')
                              ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                              : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Helpful Critique</span>
                          <span className="font-mono ml-1 px-1.5 py-0.2 rounded-full bg-black/20 text-[11px]">
                            {critique.helpfulVotes}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setReplyingCritiqueId(replyingCritiqueId === critique.id ? null : critique.id)}
                          className="tactile-btn text-xs text-white/60 hover:text-amber-300 flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Reply to Artist</span>
                        </button>
                      </div>

                      {/* Replies List */}
                      {critique.replies && critique.replies.length > 0 && (
                        <div className="mt-4 pl-4 border-l-2 border-amber-500/30 space-y-2.5">
                          {critique.replies.map(reply => (
                            <div key={reply.id} className="p-3 rounded-xl bg-white/5 text-xs space-y-1">
                              <div className="flex items-center justify-between text-white/70">
                                <span className="font-semibold text-white flex items-center gap-1.5">
                                  {reply.authorDisplayName}
                                  {reply.isArtistResponse && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                                      ORIGINAL ARTIST
                                    </span>
                                  )}
                                </span>
                                <span className="text-[10px] text-white/40">
                                  {new Date(reply.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-white/90 leading-relaxed">
                                {reply.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply Composer Input */}
                      {replyingCritiqueId === critique.id && (
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="text"
                            value={replyContent}
                            onChange={e => setReplyContent(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSendReply(critique.id)}
                            placeholder={currentUser?.uid === request.artistId ? "Reply as the original artist..." : "Add a constructive follow-up note..."}
                            className="flex-1 p-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:border-amber-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendReply(critique.id)}
                            className="tactile-btn px-4 py-2.5 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400"
                          >
                            Send
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
