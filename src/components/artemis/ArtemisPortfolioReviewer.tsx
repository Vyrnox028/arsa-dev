import React, { useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { Post, ArtemisMultiImageComparison } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Sparkles,
  TrendingUp,
  Layers,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Upload,
  ArrowRight,
  RefreshCw,
  Compass,
  Trophy
} from 'lucide-react';

export const ArtemisPortfolioReviewer: React.FC = () => {
  const { posts, currentUser, saveMultiImageComparison, awardXp } = useArsa();

  const [selectedPostIds, setSelectedPostIds] = useState<string[]>(
    posts.slice(0, 3).map((p) => p.id)
  );
  const [customArtworks, setCustomArtworks] = useState<
    { id: string; title: string; imageUrl: string }[]
  >([]);
  const [isReviewing, setIsReviewing] = useState(false);
  const [portfolioResult, setPortfolioResult] = useState<ArtemisMultiImageComparison | null>(null);

  const toggleSelectPost = (id: string) => {
    soundEffects.playTap(1.0);
    if (selectedPostIds.includes(id)) {
      if (selectedPostIds.length + customArtworks.length <= 2) {
        return; // maintain minimum 2
      }
      setSelectedPostIds(selectedPostIds.filter((pId) => pId !== id));
    } else {
      if (selectedPostIds.length + customArtworks.length >= 5) {
        return; // max 5
      }
      setSelectedPostIds([...selectedPostIds, id]);
    }
  };

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedPostIds.length + customArtworks.length < 5) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        const newArt = {
          id: 'custom_' + Date.now(),
          title: `Custom Study #${customArtworks.length + 1}`,
          imageUrl: result
        };
        setCustomArtworks((prev) => [...prev, newArt]);
        soundEffects.playSuccess();
      };
      reader.readAsDataURL(file);
    }
  };

  const removeCustomArt = (id: string) => {
    setCustomArtworks(customArtworks.filter((a) => a.id !== id));
    soundEffects.playTrash();
  };

  const handleRunPortfolioReview = async () => {
    const chosenPosts = posts.filter((p) => selectedPostIds.includes(p.id));
    const allArtworks = [
      ...chosenPosts.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        imageUrl: p.imageUrl,
        createdAt: p.createdAt
      })),
      ...customArtworks.map((c) => ({
        id: c.id,
        title: c.title,
        category: 'Study',
        imageUrl: c.imageUrl,
        createdAt: new Date().toISOString()
      }))
    ];

    if (allArtworks.length < 2) return;

    setIsReviewing(true);
    soundEffects.playArtemisBowRelease();

    try {
      const res = await fetch('/api/artemis/portfolio-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworks: allArtworks,
          artistName: currentUser?.displayName || 'Arsa Artist'
        })
      });

      const data = await res.json();
      if (data) {
        const comparison: ArtemisMultiImageComparison = {
          id: 'comp_' + Date.now(),
          createdAt: new Date().toISOString(),
          artworkIds: allArtworks.map((a) => a.id),
          artworkTitles: allArtworks.map((a) => a.title),
          growthTrajectoryScore: data.consistencyScore ? data.consistencyScore * 20 : 88,
          styleConsistencyRating: data.consistencyScore >= 4.5 ? 'Masterful Signature' : 'Developing Cohesion',
          recurringStrengths: data.commonStrengths || ['Consistent lighting discipline', 'Solid tonal balance'],
          recurringWeaknesses: data.commonBlindspots || ['Tendency towards centered focal placement'],
          synthesisSummary: data.summary || 'Strong technical progression across perspective and value hierarchies.',
          paletteEvolution: data.colorPaletteTrajectory || 'Expanding from warm analog hues to rich atmospheric twilight palettes.',
          recommendedStudies: data.nextSteps || ['Explore dynamic 3-point perspective', 'Deepen lost edge control']
        };

        setPortfolioResult(comparison);
        saveMultiImageComparison(comparison);
        soundEffects.playMoonChime();
        awardXp(120, 'Portfolio Trajectory Review', `${allArtworks.length} Artworks Analyzed`, '📜');
      }
    } catch (e) {
      console.error('Error running portfolio review:', e);
      soundEffects.playTrash();
    } finally {
      setIsReviewing(false);
    }
  };

  const totalSelected = selectedPostIds.length + customArtworks.length;

  return (
    <div className="space-y-6">
      {/* Portfolio Selector Card */}
      <div className="rounded-3xl bg-slate-950/70 border border-purple-500/25 p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-500/20">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">
                Multi-Artwork Portfolio Review & Growth Trajectory
              </h3>
            </div>
            <p className="text-xs text-purple-200/80 mt-0.5">
              Select 2 to 5 artworks to let Artemis detect recurring technical strengths, hidden blindspots, and style continuity.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-purple-300 font-semibold">
              Selected: <strong className="text-amber-300">{totalSelected}/5</strong>
            </span>
            <label className="px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all shadow-md">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Piece</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCustomUpload}
                disabled={totalSelected >= 5}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Artworks gallery selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {posts.map((post) => {
            const isSelected = selectedPostIds.includes(post.id);
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => toggleSelectPost(post.id)}
                className={`relative rounded-2xl overflow-hidden aspect-square border text-left transition-all group ${
                  isSelected
                    ? 'border-emerald-400 ring-2 ring-emerald-400/50 shadow-lg scale-[1.02]'
                    : 'border-slate-800 opacity-60 hover:opacity-100 hover:border-purple-500/50'
                }`}
              >
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2 flex flex-col justify-between">
                  <div className="flex justify-end">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isSelected ? 'bg-emerald-500 text-white' : 'bg-black/60 text-slate-300'
                      }`}
                    >
                      {isSelected ? '✓' : '+'}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-white truncate drop-shadow">
                    {post.title}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Custom Artworks */}
          {customArtworks.map((custom) => (
            <div
              key={custom.id}
              className="relative rounded-2xl overflow-hidden aspect-square border border-emerald-400 ring-2 ring-emerald-400/50 shadow-lg"
            >
              <img
                src={custom.imageUrl}
                alt={custom.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2 flex flex-col justify-between">
                <button
                  type="button"
                  onClick={() => removeCustomArt(custom.id)}
                  className="self-end p-1 rounded-full bg-rose-600/80 text-white hover:bg-rose-500"
                >
                  <X className="w-3 h-3" />
                </button>
                <span className="text-[11px] font-bold text-emerald-300 truncate">
                  {custom.title}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Trigger Button */}
        <div className="pt-3 border-t border-purple-500/20 flex justify-end">
          <button
            type="button"
            disabled={totalSelected < 2 || isReviewing}
            onClick={handleRunPortfolioReview}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-emerald-950/60 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {isReviewing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Artemis is Synthesizing Portfolio Growth Trajectory...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Run Portfolio Comparative Review ({totalSelected} Pieces)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Portfolio Analysis Results */}
      {portfolioResult && (
        <div className="rounded-3xl bg-slate-950/80 border border-emerald-500/30 p-6 shadow-2xl space-y-6 animate-in fade-in">
          {/* Header Metric Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-inner">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                  Portfolio Trajectory Score
                </span>
                <h4 className="text-xl font-black text-white flex items-center gap-2">
                  <span>{portfolioResult.growthTrajectoryScore}/100</span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    {portfolioResult.styleConsistencyRating}
                  </span>
                </h4>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400">Artworks in Study</span>
              <p className="text-xs font-bold text-purple-200">
                {portfolioResult.artworkTitles.join(' • ')}
              </p>
            </div>
          </div>

          {/* Core Synthesis Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/20 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                <span>Recurring Technical Strengths</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {(portfolioResult.recurringStrengths || []).map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Blindspots */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/20 space-y-2">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" />
                <span>Recurring Blindspots & Target Areas</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {(portfolioResult.recurringWeaknesses || []).map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Palette Evolution & Trajectory */}
          <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-2">
            <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
              <Layers className="w-4 h-4" />
              <span>Palette & Stylistic Evolution</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {portfolioResult.paletteEvolution}
            </p>
          </div>

          {/* Recommended Next Studies */}
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 space-y-2">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Compass className="w-4 h-4" />
              <span>Recommended Iterative Practice Studies</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {(portfolioResult.recommendedStudies || []).map((study, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-900/80 border border-indigo-500/20 text-xs text-slate-300 flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span>{study}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
