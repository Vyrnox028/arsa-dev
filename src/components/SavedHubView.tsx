import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Bookmark, FolderHeart, Search, FileText, Trash2, ArrowRight } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';
import { Post } from '../types';

export const SavedHubView: React.FC<{ onOpenPostDetail: (post: Post) => void }> = ({ onOpenPostDetail }) => {
  const { posts, savedPostIds, savedBookIds, setViewingPost } = useArsa();
  const [activeTab, setActiveTab] = useState<'artworks' | 'collections' | 'searches' | 'drafts'>('artworks');

  const savedPosts = posts.filter(p => savedPostIds.includes(p.id));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="arsa-card p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-slate-900/60 border border-[var(--border-subtle)] space-y-3">
        <div className="absolute right-4 top-4 text-6xl opacity-10" aria-hidden="true">🔖</div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] text-xs font-bold uppercase tracking-wider">
          <Bookmark className="w-3.5 h-3.5" />
          <span>Unified Saved Hub</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-display">Your Curated Sanctuary</h1>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-xl">
          All your bookmarked artworks, expert critique collections, saved search alert filters, and creator drafts in one place.
        </p>
      </div>

      {/* Navigation Sub-tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3 overflow-x-auto">
        {[
          { id: 'artworks', label: 'Saved Artworks', count: savedPosts.length, icon: Bookmark },
          { id: 'collections', label: 'Collections', count: 3, icon: FolderHeart },
          { id: 'searches', label: 'Saved Search Alerts', count: 4, icon: Search },
          { id: 'drafts', label: 'Creator Drafts', count: 2, icon: FileText }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundEffects.playTap(1.0);
                setActiveTab(tab.id as any);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[var(--accent-primary)] text-white shadow-md'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-[var(--border-subtle)] text-[var(--text-muted)]'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content Panels */}
      {activeTab === 'artworks' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedPosts.length === 0 ? (
            <div className="col-span-full py-16 text-center text-xs text-[var(--text-muted)]">
              No saved artworks yet. Tap the bookmark icon on any artwork card to save it here.
            </div>
          ) : (
            savedPosts.map(post => (
              <div
                key={post.id}
                onClick={() => onOpenPostDetail(post)}
                className="arsa-card group cursor-pointer overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50 transition-all duration-300"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-subtle)] relative">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                    {post.category}
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors truncate">
                    {post.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>by @{post.authorUsername}</span>
                    <span className="font-mono">{post.likesCount} likes</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { id: 'col_1', title: 'Moonlit Calligraphy Masterpieces', count: 12, cover: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80' },
            { id: 'col_2', title: 'Cyberpunk & Neo-Traditional', count: 8, cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80' },
            { id: 'col_3', title: 'Expert Critique References', count: 15, cover: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&auto=format&fit=crop&q=80' }
          ].map(c => (
            <div key={c.id} className="arsa-card p-4 space-y-3 border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40 transition-all">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[var(--surface-subtle)]">
                <img src={c.cover} alt={c.title} className="w-full h-full object-cover" />
              </div>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">{c.title}</h4>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>{c.count} artworks</span>
                <button className="text-[var(--accent-primary)] font-bold flex items-center gap-1 hover:underline">
                  <span>View</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'searches' && (
        <div className="space-y-3">
          {[
            { id: 's_1', query: 'Calligraphy & Devanagari in Moon Phase', freq: 'Instant Notification' },
            { id: 's_2', query: 'Digital Painting with Feedback Requested', freq: 'Daily Digest' },
            { id: 's_3', query: 'Verified Mentor Masterpieces Under 500 Coins', freq: 'Instant Notification' }
          ].map(s => (
            <div key={s.id} className="arsa-card p-4 flex items-center justify-between border border-[var(--border-subtle)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
                  <Search className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{s.query}</h4>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Alert frequency: {s.freq}</p>
                </div>
              </div>
              <button
                onClick={() => soundEffects.playTap(1.0)}
                className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                title="Delete saved search alert"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'drafts' && (
        <div className="space-y-3">
          {[
            { id: 'd_1', title: 'Untitled Calligraphy Scroll Study #4', updated: '2 hours ago', category: 'Calligraphy' },
            { id: 'd_2', title: 'Cyberpunk Neon Geisha Concept Sketch', updated: 'Yesterday', category: 'Concept Art' }
          ].map(d => (
            <div key={d.id} className="arsa-card p-4 flex items-center justify-between border border-[var(--border-subtle)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{d.title}</h4>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Category: {d.category} • Saved {d.updated}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => soundEffects.playTap(1.0)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Resume Draft
                </button>
                <button
                  onClick={() => soundEffects.playTap(1.0)}
                  className="p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
