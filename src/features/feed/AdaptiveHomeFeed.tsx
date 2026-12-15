import React, { useMemo, useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { Post, UserRoleFocus } from '../../types';
import { ArtworkCard } from '../../components/ArtworkCard';
import { AdaptiveOnboardingBanner, FeatureTipBanner } from '../onboarding/OnboardingExperience';
import { soundEffects } from '../../utils/audioEffects';
import { getCurrentMoonPhase } from '../../utils/lunarCycle';
import { LunarPhaseTimerWidget } from '../../components/LunarPhaseTimerWidget';
import { Button } from '../../components/ui/Button';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Film,
  Filter,
  GraduationCap,
  Layers,
  Monitor,
  Palette,
  PenTool,
  PlusCircle,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  TrendingUp
} from 'lucide-react';

interface AdaptiveHomeFeedProps {
  onOpenPostDetail: (post: Post) => void;
}

export const AdaptiveHomeFeed: React.FC<AdaptiveHomeFeedProps> = ({ onOpenPostDetail }) => {
  const {
    posts,
    searchQuery,
    setSearchQuery,
    setIsCreateModalOpen,
    setActiveTab,
    topArtists,
    adaptivePrefs,
    updateAdaptivePrefs,
    likedPostIds,
    savedPostIds,
    onboardingState,
    reopenOnboarding,
    t
  } = useArsa();

  const [activeFilter, setActiveFilter] = useState<'all' | 'feedback' | 'reviewed'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const lunar = getCurrentMoonPhase();
  const safePosts = Array.isArray(posts) ? posts : [];
  const safeTopArtists = Array.isArray(topArtists) ? topArtists : [];

  const exploreCategories = [
    { id: 'story_writing', name: 'Story Writing', icon: BookOpen, count: '340+ Stories' },
    { id: 'drawings', name: 'Drawings', icon: PenTool, count: '1.2k Sketches' },
    { id: 'graphic_design', name: 'Graphic Design', icon: Monitor, count: '820+ Designs' },
    { id: 'animation', name: 'Animation', icon: Film, count: '290+ Clips' },
    { id: 'painting', name: 'Painting', icon: Palette, count: '950+ Artworks' },
    { id: 'others', name: 'Others', icon: Layers, count: '410+ Works' }
  ];

  const personalizedPosts = useMemo(() => {
    const interestsSet = new Set(adaptivePrefs.interests || []);
    const recentCategories = new Set(
      safePosts
        .filter((p) => likedPostIds.includes(p.id) || savedPostIds.includes(p.id))
        .map((p) => p.category)
    );

    const scorePost = (p: Post): number => {
      let score = (p.likesCount || 0) * 0.1 + (p.savesCount || 0) * 0.2;
      if (interestsSet.has(p.category)) score += 36;
      if (recentCategories.has(p.category)) score += 22;

      if (adaptivePrefs.userRoleFocus === 'artist' && p.isFeedbackRequested) score += 30;
      if (adaptivePrefs.userRoleFocus === 'collector' && p.isForSale) score += 45;
      if (adaptivePrefs.userRoleFocus === 'learner' && p.isExpertReviewed) score += 42;
      return score;
    };

    return [...safePosts].sort((a, b) => scorePost(b) - scorePost(a));
  }, [safePosts, adaptivePrefs.userRoleFocus, adaptivePrefs.interests, likedPostIds, savedPostIds]);

  const filteredPosts = personalizedPosts.filter((p) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title?.toLowerCase().includes(q);
      const matchDesc = p.description?.toLowerCase().includes(q);
      const matchAuthor = p.authorUsername?.toLowerCase().includes(q);
      const matchTags = Array.isArray(p.tags) && p.tags.some((tItem) => tItem.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchAuthor && !matchTags) return false;
    }

    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Story Writing') {
        return p.category === 'Story' || p.title?.toLowerCase().includes('story');
      }
      if (selectedCategory === 'Drawings') {
        return p.category === 'Drawing' || p.category === 'Character Design' || p.category === 'Digital Art';
      }
      if (selectedCategory === 'Graphic Design') {
        return p.category === 'Graphic Design' || p.category === 'Typography' || p.category === '3D Art';
      }
      if (selectedCategory === 'Others') {
        return !['Story', 'Drawing', 'Graphic Design', 'Animation', 'Painting'].includes(p.category);
      }
      if (p.category !== selectedCategory) return false;
    }

    if (activeFilter === 'feedback') return p.isFeedbackRequested;
    if (activeFilter === 'reviewed') return p.isExpertReviewed;
    return true;
  });

  const roleFocusButtons: Array<{ id: UserRoleFocus; label: string; icon: any }> = [
    { id: 'artist', label: t('home.roleArtist'), icon: Palette },
    { id: 'collector', label: t('home.roleCollector'), icon: ShoppingBag },
    { id: 'learner', label: t('home.roleLearner'), icon: GraduationCap }
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-6 animate-fadeIn pb-24">
      <AdaptiveOnboardingBanner />

      {/* Moonlit Royal Gallery Welcome Hero */}
      <section className="relative w-full max-w-full overflow-hidden lunar-crater-surface p-5 sm:p-7">
        <div className="relative z-10 space-y-5 w-full max-w-full min-w-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full max-w-full">
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[var(--gold-accent)]">
                {lunar.emoji} {lunar.phaseName} · {lunar.illumination}% Illumination · Seen, heard, rewarded
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-tight text-[var(--text-primary)] leading-[1.08]">
                {t('home.welcome')}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] italic max-w-2xl">
                "{lunar.nocturnalQuote}"
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              <LunarPhaseTimerWidget variant="compact" />
              <Button
                variant="gold"
                onClick={() => {
                  soundEffects.playTap(1.2);
                  setIsCreateModalOpen(true);
                }}
                leftIcon={<PlusCircle className="w-4 h-4" />}
              >
                {t('action.post')}
              </Button>
            </div>
          </div>

          {/* Role Personalization + Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-1.5 flex-wrap pt-2 sm:pt-0">
              {roleFocusButtons.map((item) => {
                const Icon = item.icon;
                const active = adaptivePrefs.userRoleFocus === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      soundEffects.playTap(1.05);
                      updateAdaptivePrefs({ userRoleFocus: item.id });
                    }}
                    className={`px-3 py-1.5 rounded-[var(--radius-control)] text-[11px] font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {onboardingState.completedIntake && (
                <button
                  type="button"
                  onClick={reopenOnboarding}
                  className="px-2.5 py-1.5 rounded-[var(--radius-control)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--gold-accent)] flex items-center gap-1 cursor-pointer"
                  title="Update onboarding role & interests"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Edit Interests</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search artworks, calligraphy, artists..."
                  aria-label="Search home feed"
                  className="w-full pl-9 pr-4 py-2 arsa-input text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEffects.playTap(1.0);
                  setActiveTab('explore');
                }}
                aria-label="Open Explore filters"
                title="Explore all filters"
                className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] text-[var(--accent-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] cursor-pointer shrink-0"
              >
                <Filter className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <FeatureTipBanner
        tipId="home_cmd_palette"
        title="Quick Jump"
        description="Press Ctrl+K (or Cmd+K) anytime to switch themes, change role focus, or jump across rooms."
      />

      {/* Featured Artists Strip */}
      <section className="space-y-2.5 w-full max-w-full min-w-0">
        <div className="flex items-center justify-between w-full max-w-full">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--gold-accent)]" />
            <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
              Featured Artists
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(1.0);
              setActiveTab('community');
            }}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            <span>Community</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto pb-1 scrollbar-none w-full max-w-full min-w-0">
          {safeTopArtists.map((artist) => (
            <button
              type="button"
              key={artist.id}
              onClick={() => {
                soundEffects.playTap(1.15);
                setActiveTab('explore');
              }}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group tactile-btn"
            >
              <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[var(--accent-primary)] to-[var(--gold-accent)] group-hover:scale-105 transition-transform">
                <img
                  src={artist.avatarUrl}
                  alt={artist.name}
                  loading="lazy"
                  className="w-full h-full rounded-full object-cover border-2 border-[var(--bg-canvas)]"
                />
              </div>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] group-hover:text-[var(--gold-accent)] truncate max-w-[72px] text-center">
                {artist.name?.split(' ')[0] || artist.username}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Explore Disciplines */}
      <section className="space-y-2.5 w-full max-w-full min-w-0">
        <div className="flex items-center justify-between w-full max-w-full">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--gold-accent)]" />
            <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
              Explore Disciplines
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            <span>All categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 w-full max-w-full">
          {exploreCategories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => {
                  soundEffects.playTap(1.1);
                  setSelectedCategory(isSelected ? 'All' : cat.name);
                }}
                className={`p-3 text-left lunar-card flex flex-col justify-between h-24 group tactile-btn min-w-0 cursor-pointer ${
                  isSelected ? 'ring-2 ring-[var(--accent-primary)]' : ''
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className="w-4 h-4 text-[var(--gold-accent)]" />
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[var(--text-primary)] truncate">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] font-medium truncate">
                    {cat.count}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Segment Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 w-full max-w-full">
        <div className="flex items-center gap-1.5 p-1 bg-[var(--surface-subtle)] rounded-[var(--radius-control)] border border-[var(--border-subtle)] overflow-x-auto max-w-full scrollbar-none">
          {[
            { id: 'all', label: 'Personalized Feed' },
            { id: 'feedback', label: 'Critique Requests' },
            { id: 'reviewed', label: 'Master Critiqued' }
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => {
                soundEffects.playTap(1.05);
                setActiveFilter(tab.id as any);
              }}
              className={`px-3 py-1.5 rounded-[calc(var(--radius-control)-2px)] text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
          >
            Clear discipline: {selectedCategory} ✕
          </button>
        )}
      </div>

      {/* Main Feed Artworks Grid or Smart Empty State */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-14 arsa-card p-8 space-y-3 w-full max-w-full">
          <Sparkles className="w-8 h-8 text-[var(--gold-accent)] mx-auto" />
          <h3 className="font-display font-bold text-xl text-[var(--text-primary)]">
            No artworks match those filters
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Clear your search and discipline filter to return to your personalized studio feed.
          </p>
          <Button
            variant="gold"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setActiveFilter('all');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-full">
          {filteredPosts.map((post) => (
            <ArtworkCard key={post.id} post={post} onOpenDetail={onOpenPostDetail} />
          ))}
        </div>
      )}
    </div>
  );
};
