import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useArsa } from '../../context/ArsaContext';
import { CritiqueRoomCard } from './CritiqueRoomCard';
import { CritiqueDetailModal } from './CritiqueDetailModal';
import { CreateCritiqueModal } from './CreateCritiqueModal';
import {
  MessageSquare,
  Sparkles,
  Bot,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Trophy,
  Flame
} from 'lucide-react';
import { ArtworkCategory } from '../../types';

export const CritiqueRoomsView: React.FC = () => {
  const { critiqueRequests, structuredCritiques } = useArsa();

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'needs_review' | 'artemis_reviewed'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ArtworkCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Total critiques count
  const totalCritiquesCount = Object.values(structuredCritiques).reduce((sum: number, list: any) => sum + (Array.isArray(list) ? list.length : 0), 0);

  // Filter list
  const filteredRequests = critiqueRequests.filter(req => {
    if (filterType === 'needs_review' && req.critiquesCount > 2) return false;
    if (filterType === 'artemis_reviewed' && !req.artemisReviewed) return false;
    if (selectedCategory !== 'All' && req.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        req.title.toLowerCase().includes(q) ||
        req.artistDisplayName.toLowerCase().includes(q) ||
        req.specificQuestions.toLowerCase().includes(q) ||
        req.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen py-6 sm:py-8 space-y-8 animate-fadeIn">
      {/* Hero Header */}
      <div className="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-br from-[#0e162d] via-[#0b1020] to-[#070B16] border border-white/10 shadow-2xl overflow-hidden">
        {/* Decorative Celestial Orbs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              PEER ART ACCELERATOR
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight leading-tight">
              Arsa Critique Rooms
            </h1>
            <p className="text-sm sm:text-base text-white/70 leading-relaxed">
              Step into constructive sanctuaries where artists review works with technical depth across composition, lighting, and anatomy. Elevate your craft with structured peer reviews and Artemis AI divine mentorship.
            </p>

            {/* Quick Stat Badges */}
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 text-xs text-white/80 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span><strong className="text-white font-mono">{critiqueRequests.length}</strong> Active Rooms</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-white/80 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span><strong className="text-white font-mono">{totalCritiquesCount}</strong> Structured Critiques</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-white/80 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <Bot className="w-4 h-4 text-purple-400" />
                <span><strong className="text-white font-mono">+75 XP</strong> per Review</span>
              </div>
            </div>
          </div>

          {/* Action CTA */}
          <div className="shrink-0">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="tactile-btn w-full sm:w-auto px-6 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all"
            >
              <Plus className="w-5 h-5" />
              Open Critique Room (+150 XP)
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by title, artist, or question..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#0B101E] border border-white/10 text-xs text-white placeholder-white/40 focus:border-amber-400 focus:outline-none"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setFilterType('all')}
            className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all ${
              filterType === 'all'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            All Rooms ({critiqueRequests.length})
          </button>
          <button
            onClick={() => setFilterType('needs_review')}
            className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all ${
              filterType === 'needs_review'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            Needs Feedback
          </button>
          <button
            onClick={() => setFilterType('artemis_reviewed')}
            className={`tactile-btn px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all flex items-center gap-1.5 ${
              filterType === 'artemis_reviewed'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-purple-400" />
            Artemis Reviewed
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {['All', 'Digital Art', 'Calligraphy', 'Concept Art', 'Traditional Painting', 'Illustration', '3D Art', 'Sketch / Study'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat as any)}
            className={`tactile-btn px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all border ${
              selectedCategory === cat
                ? 'bg-white/15 text-white border-white/30 shadow-sm'
                : 'bg-black/30 text-white/60 border-white/5 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Critique Rooms */}
      {filteredRequests.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white/5 border border-white/10 text-center space-y-4">
          <MessageSquare className="w-12 h-12 text-white/30 mx-auto" />
          <h3 className="text-lg font-serif font-bold text-white">No Critique Rooms Match Your Criteria</h3>
          <p className="text-xs text-white/60 max-w-md mx-auto">
            Try adjusting your search or category filter, or be the first to open a new critique room for this medium.
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="tactile-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-black hover:bg-amber-400 inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Open a Room
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map(request => (
            <CritiqueRoomCard
              key={request.id}
              request={request}
              onClick={() => setSelectedRequestId(request.id)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {selectedRequestId && (
        <CritiqueDetailModal
          requestId={selectedRequestId}
          onClose={() => setSelectedRequestId(null)}
        />
      )}

      {isCreateOpen && (
        <CreateCritiqueModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
        />
      )}
    </div>
  );
};
