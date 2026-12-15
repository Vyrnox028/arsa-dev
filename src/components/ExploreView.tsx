import React, { useMemo, useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Post, ArtBook, MoonPhaseFilter } from '../types';
import { ArtworkCard } from './ArtworkCard';
import { MoonPhaseFilterDropdown } from './MoonPhaseFilterDropdown';
import {
  countPostsByMoonPhase,
  getMoonPhaseMeta,
  matchesMoonPhase
} from '../utils/moonPhaseFilter';
import { soundEffects } from '../utils/audioEffects';
import {
  Sparkles,
  TrendingUp,
  Search,
  Users,
  Compass,
  Check,
  UserPlus,
  BookOpen,
  ArrowRight,
  Flame,
  Star,
  Eye,
  Heart,
  MessageCircle
} from 'lucide-react';

interface ExploreViewProps {
  onOpenPostDetail: (post: Post) => void;
  onOpenBookReader: (book: ArtBook) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  onOpenPostDetail,
  onOpenBookReader
}) => {
  const { posts, books, topArtists, followedUserIds, toggleFollowUser } = useArsa();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMoonPhase, setSelectedMoonPhase] = useState<MoonPhaseFilter>('all');
  const [exploreSearch, setExploreSearch] = useState<string>('');

  const safePosts = Array.isArray(posts) ? posts : [];
  const safeBooks = Array.isArray(books) ? books : [];
  const safeTopArtists = Array.isArray(topArtists) ? topArtists : [];
  const safeFollowedUserIds = Array.isArray(followedUserIds) ? followedUserIds : [];

  const categories = [
    'All',
    'Story Writing',
    'Drawings',
    'Graphic Design',
    'Animation',
    'Painting',
    'Others'
  ];

  const matchesCategory = (p: Post, cat: string) => {
    if (cat === 'All') return true;
    if (cat === 'Story Writing') return p.category === 'Story';
    if (cat === 'Drawings') return p.category === 'Drawing' || p.category === 'Digital Art' || p.category === 'Character Design';
    if (cat === 'Graphic Design') return p.category === 'Graphic Design' || p.category === 'Typography' || p.category === '3D Art' || p.category === 'UI/UX';
    if (cat === 'Animation') return p.category === 'Animation';
    if (cat === 'Painting') return p.category === 'Painting' || p.category === 'Calligraphy' || p.category === 'Fine Art';
    if (cat === 'Others') {
      return !['Story', 'Drawing', 'Digital Art', 'Character Design', 'Graphic Design', 'Typography', '3D Art', 'UI/UX', 'Animation', 'Painting', 'Calligraphy', 'Fine Art'].includes(p.category);
    }
    return true;
  };

  const searchAndCategoryPosts = useMemo(
    () =>
      safePosts.filter((p) => {
        if (exploreSearch) {
          const q = exploreSearch.toLowerCase();
          const match =
            p.title?.toLowerCase().includes(q) ||
            p.authorUsername?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            (Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q)));
          if (!match) return false;
        }
        return matchesCategory(p, selectedCategory);
      }),
    [safePosts, exploreSearch, selectedCategory]
  );

  const phaseCounts = useMemo(
    () => countPostsByMoonPhase(searchAndCategoryPosts),
    [searchAndCategoryPosts]
  );

  const filteredPosts = useMemo(
    () => searchAndCategoryPosts.filter((p) => matchesMoonPhase(p, selectedMoonPhase)),
    [searchAndCategoryPosts, selectedMoonPhase]
  );

  const activeMoonPhaseMeta = getMoonPhaseMeta(selectedMoonPhase);

  const trendingArtworks = safePosts.slice(0, 3);
  const featuredBook = safeBooks[0];

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-7 animate-fade-in pb-24">
      {/* Header Banner */}
      <div className="relative w-full max-w-full rounded-2xl overflow-hidden lunar-crater-surface p-5 sm:p-7 shadow-xl">
        <div className="max-w-2xl space-y-3 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full moon-badge text-[11px] font-bold shadow-2xs">
            <Compass className="w-3 h-3 text-[var(--accent-primary)] animate-spin-slow" />
            <span>Discover & Inspire</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Explore ARSA
          </h1>

          <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium break-words">
            Discover original artworks, read collaborative art books, and explore calligraphy masterpieces beneath the moon.
          </p>

          {/* Search bar inside banner */}
          <div className="pt-1 w-full max-w-full">
            <div className="relative max-w-lg w-full">
              <Search className="w-3.5 h-3.5 text-[#9fb4ff] absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={exploreSearch}
                onChange={(e) => setExploreSearch(e.target.value)}
                placeholder="Search by title, tag, style, or creator..."
                className="w-full max-w-full pl-9 pr-4 py-2 arsa-input text-xs rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category & Moon Phase Aesthetic Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full max-w-full">
        <div className="flex items-center gap-1.5 p-1 bg-[var(--surface-card)] rounded-full border border-[var(--border-subtle)] overflow-x-auto max-w-full scrollbar-none backdrop-blur-md">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  soundEffects.playTap(1.05);
                  setSelectedCategory(cat);
                }}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all tactile-btn ${
                  isSelected
                    ? 'lunar-silver-btn shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <MoonPhaseFilterDropdown
          value={selectedMoonPhase}
          onChange={setSelectedMoonPhase}
          counts={phaseCounts}
        />
      </div>

      {/* Trending This Week Carousel / Big Cards */}
      <div className="space-y-3 w-full max-w-full min-w-0">
        <div className="flex items-center justify-between w-full max-w-full">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-rose-500" />
            <h2 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Trending This Week
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-400">
            Top voted by community
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-full">
          {trendingArtworks.map((post) => (
            <div
              key={`trend-${post.id}`}
              onClick={() => {
                soundEffects.playSwoosh();
                onOpenPostDetail(post);
              }}
              className="arsa-card overflow-hidden group cursor-pointer flex flex-col justify-between tactile-btn w-full max-w-full"
            >
              <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden w-full">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-white shadow-xs">
                  🔥 Trending
                </div>
              </div>

              <div className="p-3 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <img
                      src={post.authorAvatar}
                      alt={post.authorUsername}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover shrink-0"
                    />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                      @{post.authorUsername}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-purple-600 dark:text-purple-400 shrink-0">
                    {post.category}
                  </span>
                </div>

                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors line-clamp-1 truncate">
                  {post.title}
                </h3>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 font-bold text-rose-600">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      {post.likesCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.commentsCount}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:underline">
                    View Details →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Creators to Discover */}
      <div className="space-y-3 w-full max-w-full min-w-0">
        <div className="flex items-center justify-between w-full max-w-full">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h2 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Creators to Discover
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-400">
            Inspiring minds you might love
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-full">
          {safeTopArtists.map((artist) => {
            const isFollowed = safeFollowedUserIds.includes(artist.id);
            return (
              <div
                key={artist.id}
                className="arsa-card p-4 flex flex-col justify-between items-center text-center space-y-2.5 w-full max-w-full min-w-0"
              >
                <div className="relative">
                  <img
                    src={artist.avatarUrl}
                    alt={artist.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-purple-100 dark:ring-white/10"
                  />
                  {artist.isExpert && (
                    <span className="absolute -bottom-0.5 -right-0.5 p-1 rounded-full bg-purple-600 text-white shadow-xs" title="Master">
                      <Star className="w-2.5 h-2.5 fill-white" />
                    </span>
                  )}
                </div>

                <div className="space-y-0.5 min-w-0 w-full">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                    {artist.name}
                  </h3>
                  <p className="text-xs text-purple-600 dark:text-purple-400 font-medium truncate">
                    {artist.specialty}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {(artist.followersCount || 0).toLocaleString()} followers
                  </p>
                </div>

                <button
                  onClick={() => {
                    soundEffects.playTap(isFollowed ? 0.9 : 1.15);
                    toggleFollowUser(artist.id);
                  }}
                  className={`w-full py-1.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1 tactile-btn ${
                    isFollowed
                      ? 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                      : 'arsa-rainbow-btn shadow-xs'
                  }`}
                >
                  {isFollowed ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* For You Handpicked Feed */}
      <div className="space-y-3 pt-1 w-full max-w-full min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 w-full max-w-full">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
            <h2 className="font-display font-bold text-base text-[var(--text-primary)] truncate">
              For You · {selectedCategory}
              {selectedMoonPhase !== 'all' ? ` · ${activeMoonPhaseMeta.label}` : ''}
            </h2>
          </div>
          <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'creation' : 'creations'}
          </span>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="text-center py-12 arsa-card p-8 w-full max-w-full space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              No creations found matching{' '}
              {selectedMoonPhase !== 'all' ? `${activeMoonPhaseMeta.label} aesthetic` : 'your filter'}.
            </p>
            {(selectedMoonPhase !== 'all' || selectedCategory !== 'All' || exploreSearch.trim().length > 0) && (
              <button
                type="button"
                onClick={() => {
                  soundEffects.playTap(0.95);
                  setSelectedMoonPhase('all');
                  setSelectedCategory('All');
                  setExploreSearch('');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl lunar-silver-btn text-xs font-bold inline-flex items-center justify-center tactile-btn"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-full">
            {filteredPosts.map((post) => (
              <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
