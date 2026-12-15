import React, { useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { Post, ArtemisMarketplaceAssistantData } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  ShoppingBag,
  Sparkles,
  Tag,
  Coins,
  Copy,
  CheckCircle2,
  RefreshCw,
  Eye,
  Lightbulb,
  Award,
  Layers
} from 'lucide-react';

interface ArtemisMarketplaceAssistantProps {
  selectedPost: Post | null;
  customImageUrl?: string | null;
}

export const ArtemisMarketplaceAssistant: React.FC<ArtemisMarketplaceAssistantProps> = ({
  selectedPost,
  customImageUrl
}) => {
  const { addCustomCoins } = useArsa();

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<ArtemisMarketplaceAssistantData | null>(null);
  const [copiedTitleIndex, setCopiedTitleIndex] = useState<number | null>(null);
  const [copiedDescription, setCopiedDescription] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);

  const activeImage = customImageUrl || selectedPost?.imageUrl || '';
  const activeTitle = selectedPost?.title || 'Studio Artwork';
  const activeCategory = selectedPost?.category || 'Digital Art';
  const activeDesc = selectedPost?.description || '';

  const handleGenerateMarketplaceKit = async () => {
    setIsLoading(true);
    soundEffects.playArtemisBowRelease();

    try {
      const response = await fetch('/api/artemis/marketplace-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeTitle,
          description: activeDesc,
          category: activeCategory,
          imageUrl: activeImage
        })
      });

      const resData = await response.json();
      if (resData && resData.assistantData) {
        setData(resData.assistantData);
        soundEffects.playArtemisHarp();
        addCustomCoins(5, 'Artemis Marketplace Kit Curation');
      }
    } catch (err) {
      console.error('Error generating marketplace kit:', err);
      soundEffects.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyTitle = (title: string, index: number) => {
    navigator.clipboard.writeText(title);
    setCopiedTitleIndex(index);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedTitleIndex(null), 2000);
  };

  const handleCopyDescription = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.evocativeDescription);
    setCopiedDescription(true);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedDescription(false), 2000);
  };

  const handleCopyTags = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.seoTags.join(', '));
    setCopiedTags(true);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedTags(false), 2000);
  };

  return (
    <div className="space-y-6 rounded-3xl bg-[#090F24] border border-indigo-500/25 p-5 sm:p-7 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-purple-600 to-indigo-600 p-[1.5px] shadow-lg shrink-0">
            <div className="w-full h-full bg-[#080D1F] rounded-[14px] flex items-center justify-center text-amber-300 text-2xl">
              🛍️
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-sky-300 text-[10px] font-black uppercase tracking-wider border border-purple-400/30 mb-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Showcase & Marketplace Curator</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <span>Artemis Marketplace & Showcase Assistant</span>
            </h3>
            <p className="text-xs text-purple-200/80">
              Prepare your artwork for showcase, collection sales, SEO discovery, and fair coin pricing.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateMarketplaceKit}
          disabled={isLoading || !activeImage}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs font-black flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all tactile-btn shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Curating Kit...</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{data ? 'Regenerate Listing Kit' : 'Curate Listing Kit'}</span>
            </>
          )}
        </button>
      </div>

      {/* Target Artwork Card */}
      <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-950/70 border border-indigo-500/20">
        {activeImage ? (
          <img
            src={activeImage}
            alt={activeTitle}
            className="w-16 h-16 rounded-xl object-cover border border-purple-500/30 shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-xs text-purple-400 shrink-0">
            No Image
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-white truncate">{activeTitle}</div>
          <div className="text-[11px] text-purple-300/80">{activeCategory} • Active Showcase Submission</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{activeDesc || 'No initial description provided.'}</div>
        </div>
      </div>

      {/* Main Kit View */}
      {!data && !isLoading && (
        <div className="text-center py-12 px-4 rounded-2xl bg-slate-950/40 border border-dashed border-indigo-500/20 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/10 flex items-center justify-center text-amber-300 text-3xl">
            🏷️
          </div>
          <h4 className="text-sm font-bold text-white">Generate Your Artwork Marketplace Kit</h4>
          <p className="text-xs text-purple-200/70 max-w-md mx-auto">
            Click "Curate Listing Kit" above. Artemis will formulate collector-ready titles, evocative storytelling descriptions, SEO discovery tags, thumbnail optimizations, and pricing guidelines.
          </p>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-14 space-y-3">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
          <div className="text-xs font-bold text-purple-200">Artemis is analyzing market resonance & crafting your listing kit...</div>
        </div>
      )}

      {data && !isLoading && (
        <div className="space-y-5 animate-fade-in">
          {/* Suggested Titles */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-indigo-500/25 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Suggested Collector Titles (Click to Copy):</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(data.suggestedTitles || []).map((st, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCopyTitle(st, idx)}
                  className="p-3 rounded-xl bg-slate-900 border border-indigo-500/20 hover:border-amber-400/50 text-left transition-all flex items-center justify-between gap-2 tactile-btn"
                >
                  <span className="text-xs font-semibold text-white">{st}</span>
                  {copiedTitleIndex === idx ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Evocative Storytelling Description */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-indigo-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-sky-400" />
                <span>Evocative Storytelling Description:</span>
              </span>

              <button
                type="button"
                onClick={handleCopyDescription}
                className="px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md tactile-btn"
              >
                {copiedDescription ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDescription ? 'Copied Description' : 'Copy Description'}</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-indigo-500/15">
              {data.evocativeDescription}
            </p>
          </div>

          {/* Pricing Guidance & Thumbnail Critique Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Pricing Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0E1533] to-[#141E47] border border-indigo-500/30 space-y-2">
              <div className="flex items-center justify-between text-amber-300 text-xs font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span>Fair Pricing Guidance (Estimate)</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-[11px] font-black">
                  {data.estimatedCoinRange.min} - {data.estimatedCoinRange.max} Arsa Coins
                </span>
              </div>
              <p className="text-xs text-purple-200/90 leading-relaxed">
                {data.estimatedCoinRange.rationale}
              </p>
              <div className="text-[10px] text-slate-400 italic">
                * Note: Pricing is algorithmic guidance based on aesthetic polish and community metrics. You retain 100% pricing autonomy.
              </div>
            </div>

            {/* Thumbnail Critique Card */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/20 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-purple-400" />
                <span>Thumbnail & Grid Readability:</span>
              </span>
              <p className="text-xs text-purple-100/90 leading-relaxed">
                {data.thumbnailOptimizationNotes}
              </p>
            </div>
          </div>

          {/* SEO Tags */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-amber-300" />
                <span>SEO & Community Discovery Tags:</span>
              </span>

              <button
                type="button"
                onClick={handleCopyTags}
                className="px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md tactile-btn"
              >
                {copiedTags ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTags ? 'Copied Tags' : 'Copy All Tags'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(data.seoTags || []).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-xl bg-purple-950/40 border border-purple-500/25 text-sky-200 text-xs font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Presentation Tips */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/20 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>Artemis Presentation Tips:</span>
            </span>
            <ul className="space-y-1.5">
              {(data.presentationTips || []).map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-purple-100/90">
                  <span className="text-amber-400 font-bold">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
