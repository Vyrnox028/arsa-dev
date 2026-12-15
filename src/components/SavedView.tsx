import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Post } from '../types';
import { ArtworkCard } from './ArtworkCard';
import { soundEffects } from '../utils/audioEffects';
import {
  Bookmark,
  Sparkles,
  FolderHeart,
  Search,
  Crown,
  ArrowRight,
  Heart
} from 'lucide-react';

interface SavedViewProps {
  onOpenPostDetail: (post: Post) => void;
}

export const SavedView: React.FC<SavedViewProps> = ({ onOpenPostDetail }) => {
  const { posts, savedPostIds } = useArsa();
  const [filterType, setFilterType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const safePosts = Array.isArray(posts) ? posts : [];
  const safeSavedIds = Array.isArray(savedPostIds) ? savedPostIds : [];
  const savedPosts = safePosts.filter(p => safeSavedIds.includes(p.id));

  const filteredPosts = savedPosts.filter(p => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!p.title.toLowerCase().includes(q) && !p.authorUsername.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (filterType === 'Artworks' && p.category === 'Story') return false;
    if (filterType === 'Stories' && !p.title.toLowerCase().includes('story') && p.category !== 'Story') return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-24">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-purple-950 via-[#181335] to-[#0d152b] p-6 sm:p-8 border border-purple-500/25 shadow-2xl text-white">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-black uppercase tracking-wider">
            <Bookmark className="w-3.5 h-3.5 fill-purple-300 text-purple-300" />
            <span>Curated Collection</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Saved Masterpieces ✨
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium">
            Your personal library of bookmarked artworks, calligraphy studies, and inspiration plates.
          </p>
        </div>
      </div>

      {/* Filter Tabs and Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {['All', 'Artworks', 'Stories', 'Tutorials'].map((item) => (
            <button
              key={item}
              onClick={() => {
                soundEffects.playTap(1.0);
                setFilterType(item);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all tactile-btn ${
                filterType === item
                  ? 'arsa-rainbow-btn text-white shadow-md font-black'
                  : 'bg-white dark:bg-[#13192B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-indigo-500/20'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved..."
            className="px-3.5 py-2 pl-9 bg-white dark:bg-[#13192B] text-slate-800 dark:text-slate-200 text-xs rounded-full border border-slate-200 dark:border-indigo-500/20 focus:outline-none focus:border-purple-400"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Grid */}
      {filteredPosts.length === 0 ? (
        <div className="arsa-card p-12 text-center space-y-3">
          <Bookmark className="w-12 h-12 text-purple-400/60 mx-auto" />
          <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-200">
            No saved masterpieces found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Tap the bookmark icon on any artwork card to add it to your personal inspiration vault.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPosts.map((post) => (
            <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
          ))}
        </div>
      )}
    </div>
  );
};
