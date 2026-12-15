import React, { useState } from 'react';
import { useArsa } from '../context/ArsaContext';
import {
  Post,
  ArtemisAnalysis,
  ArtemisAnalysisMode,
  ArtemisSketchMode,
  ArtemisAssessmentScore
} from '../types';
import { soundEffects } from '../utils/audioEffects';
import { safeParseJsonResponse } from '../utils/safeFetchJson';
import { ArtemisSketchOverlay } from './artemis/ArtemisSketchOverlay';
import { ArtemisPortfolioReviewer } from './artemis/ArtemisPortfolioReviewer';
import { ArtemisHistoryViewer } from './artemis/ArtemisHistoryViewer';
import { ArtemisOracleChat } from './artemis/ArtemisOracleChat';
import { ArtemisTrainingCoach } from './artemis/ArtemisTrainingCoach';
import { ArtemisPracticePlanner } from './artemis/ArtemisPracticePlanner';
import { ArtemisCreativeMuse } from './artemis/ArtemisCreativeMuse';
import { ArtemisMarketplaceAssistant } from './artemis/ArtemisMarketplaceAssistant';
import { ArtemisPromptStudio } from './artemis/ArtemisPromptStudio';
import { ArtemisStudioModal } from './ArtemisStudioModal';
import {
  Sparkles,
  Layers,
  MessageSquare,
  Compass,
  Target,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Copy,
  PenTool,
  Upload,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  BookOpen,
  Crown,
  History,
  Info,
  Maximize2,
  RefreshCw,
  Award,
  Palette,
  Eye,
  HelpCircle,
  Calendar,
  ShoppingBag,
  Zap
} from 'lucide-react';

export const ArtemisView: React.FC = () => {
  const { posts, comments, currentUser, saveArtemisAnalysis, addCustomCoins } = useArsa();

  // Navigation sub-tabs
  const [activeTab, setActiveTab] = useState<
    'vision_oracle' | 'prompt_studio' | 'training_coach' | 'practice_planner' | 'creative_muse' | 'marketplace_kit' | 'portfolio' | 'oracle_chat' | 'history' | 'lore'
  >('vision_oracle');

  // Active artwork selection
  const [selectedPost, setSelectedPost] = useState<Post>(posts[0] || null);
  const [customDraftUrl, setCustomDraftUrl] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Analysis Configuration Controls
  const [analysisMode, setAnalysisMode] = useState<ArtemisAnalysisMode>('deep');
  const [sketchMode, setSketchMode] = useState<ArtemisSketchMode>('gesture');
  const [audienceLevel, setAudienceLevel] = useState<'beginner' | 'pro'>('pro');

  // Artist Intention Inputs
  const [artistGoal, setArtistGoal] = useState('');
  const [artistQuestion, setArtistQuestion] = useState('');
  const [isIntentionsOpen, setIsIntentionsOpen] = useState(false);

  // Analysis Execution & Result
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ArtemisAnalysis | null>(null);
  const [copiedTakeaways, setCopiedTakeaways] = useState(false);

  const currentImage = customDraftUrl || selectedPost?.imageUrl || '';
  const postComments = selectedPost ? (comments[selectedPost.id] || []) : [];

  const handleRunAnalysis = async (customPost?: Post, overrideSketchMode?: ArtemisSketchMode) => {
    const post = customPost || selectedPost;
    if (!post && !customDraftUrl) return;

    setIsAnalyzing(true);
    soundEffects.playArtemisBowRelease();

    const activeSketchMode = overrideSketchMode || sketchMode;

    try {
      const response = await fetch('/api/artemis/image-specific-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: post?.id,
          title: post?.title || 'Studio Piece',
          artistName: post?.authorDisplayName || currentUser?.displayName || 'Arsa Artisan',
          category: post?.category || 'Fine Art',
          description: post?.description || '',
          imageUrl: currentImage,
          analysisMode,
          sketchMode: activeSketchMode,
          audienceLevel,
          artistIntentions: {
            goal: artistGoal,
            question: artistQuestion,
          },
          comments: post ? (comments[post.id] || []) : [],
          previousArtworks: posts.slice(0, 3).map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            imageUrl: p.imageUrl,
          })),
        }),
      });

      const data = await safeParseJsonResponse<any>(response);
      if (data) {
        const analysisObj = data.analysis || data;
        setAnalysisResult(analysisObj);
        saveArtemisAnalysis(analysisObj);
        addCustomCoins(10, 'Artemis Vision Analysis Consultation');
      }
    } catch {
      soundEffects.playError();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setCustomDraftUrl(result);
        soundEffects.playSuccess();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCopyNotes = () => {
    if (!analysisResult) return;
    const text =
      `🏹 Artemis Divine Review for "${analysisResult.artworkTitle}":\n` +
      `Rubric Score: ${analysisResult.goddessRating.toFixed(1)}/5.0 (${analysisResult.analysisMode.toUpperCase()} MODE)\n\n` +
      `Observed Elements:\n` +
      `• Medium: ${analysisResult.visibleElements?.mediumDetected || 'Visual Art'}\n` +
      `• Focal Area: ${analysisResult.visibleElements?.focalArea || 'Primary subject'}\n\n` +
      `Strengths:\n${analysisResult.divineStrengths.map((s) => `• ${s}`).join('\n')}\n\n` +
      `Actionable Critiques:\n${analysisResult.arrowCritiques.map((w) => `• ${w}`).join('\n')}\n\n` +
      `Bridge the Gap Advice:\n${analysisResult.discrepancyAudit?.bridgeTheGapAdvice || 'Maintain strong value hierarchies.'}`;

    navigator.clipboard.writeText(text);
    setCopiedTakeaways(true);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedTakeaways(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-24 text-slate-100">
      {/* Artemis Celestial Temple Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B132E] via-[#121B40] to-[#0A0F26] p-6 sm:p-8 border border-indigo-500/30 shadow-2xl lunar-moon-glow">
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 via-purple-500 to-sky-400 p-[1.5px] shadow-xl shadow-indigo-500/30 shrink-0">
                <div className="w-full h-full bg-[#080D21] rounded-[14px] flex items-center justify-center relative overflow-hidden">
                  <span className="text-3xl">🏹</span>
                </div>
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-sky-300 text-[11px] font-black uppercase tracking-wider border border-purple-400/30 mb-1">
                  <Sparkles className="w-3 h-3 text-amber-300 animate-spin" />
                  <span>Sanctuary of Artemis • AI Personal Art Intelligence</span>
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>Artemis AI Art Intelligence</span>
                </h1>
                <p className="text-xs sm:text-sm text-purple-200/90 font-medium max-w-2xl mt-1">
                  "Every artist has a light worth discovering." Artemis provides two-layer visual audits, multi-mode wireframe blueprints, Socratic eye training, personalized practice plans, and creative ideation.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => {
                  soundEffects.playArtemisBowRelease();
                  setIsModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:scale-105 text-white text-xs font-black flex items-center gap-2 shadow-lg transition-all tactile-btn"
              >
                <span>Interactive Studio Mode</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Navigation Sub-tabs */}
          <div className="flex items-center gap-2 pt-3 border-t border-indigo-500/20 overflow-x-auto no-scrollbar">
            {[
              { id: 'vision_oracle', label: '🏹 Vision Oracle & Wireframes', icon: Layers },
              { id: 'prompt_studio', label: '✨ 11-Part Formula & Tools', icon: Sparkles },
              { id: 'training_coach', label: '🎯 Socratic Eye Coach', icon: Target },
              { id: 'practice_planner', label: '📅 Practice Planner', icon: Calendar },
              { id: 'creative_muse', label: '🎨 Creative Muse', icon: Compass },
              { id: 'marketplace_kit', label: '🛍️ Marketplace Curator', icon: ShoppingBag },
              { id: 'portfolio', label: '📜 Portfolio Growth', icon: TrendingUp },
              { id: 'oracle_chat', label: '🔮 Oracle Chat', icon: MessageSquare },
              { id: 'history', label: '🏛️ History & Memory', icon: History },
              { id: 'lore', label: '👑 Goddess Canon', icon: Crown },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundEffects.playTap(1.05);
                    setActiveTab(tab.id as any);
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap tactile-btn ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                      : 'bg-[#0E1530] text-slate-300 hover:bg-white/10 hover:text-white border border-indigo-500/20'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-purple-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 1. VISION ORACLE TAB (Image-Specific Analyzer & Wireframes) */}
      {activeTab === 'vision_oracle' && (
        <div className="space-y-6">
          {/* Artwork Selection & Upload */}
          <div className="p-5 rounded-3xl bg-[#090F24] border border-indigo-500/25 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-sky-400" />
                <span>Select Artwork to Analyze or Upload a New Draft</span>
              </div>

              <label className="px-3 py-1.5 rounded-full bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer tactile-btn">
                <Upload className="w-3.5 h-3.5 text-purple-300" />
                <span>Upload Custom Draft</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {posts.slice(0, 6).map((post) => {
                const isSelected = selectedPost?.id === post.id && !customDraftUrl;
                return (
                  <button
                    key={post.id}
                    onClick={() => {
                      soundEffects.playTap(1.0);
                      setSelectedPost(post);
                      setCustomDraftUrl(null);
                    }}
                    className={`relative rounded-2xl overflow-hidden aspect-square border transition-all text-left group ${
                      isSelected
                        ? 'border-amber-400 ring-2 ring-amber-400/50 scale-102 shadow-lg'
                        : 'border-indigo-500/30 hover:border-purple-400'
                    }`}
                  >
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2 flex flex-col justify-end">
                      <span className="text-[11px] font-bold text-white truncate">
                        {post.title}
                      </span>
                    </div>
                  </button>
                );
              })}

              {customDraftUrl && (
                <div className="relative rounded-2xl overflow-hidden aspect-square border border-amber-400 ring-2 ring-amber-400/50 shadow-lg">
                  <img
                    src={customDraftUrl}
                    alt="Custom Upload"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2 flex flex-col justify-end">
                    <span className="text-[11px] font-bold text-amber-300 truncate">
                      Custom Upload
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Analysis Controls Toolbar */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-purple-500/20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                {/* Analysis Mode Selector */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-purple-300 font-bold">Analysis Mode:</span>
                  <select
                    value={analysisMode}
                    onChange={(e) => {
                      soundEffects.playTap(1.1);
                      setAnalysisMode(e.target.value as ArtemisAnalysisMode);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 border border-purple-500/30 text-xs font-semibold text-sky-200 focus:outline-none focus:border-amber-400"
                  >
                    <option value="quick">Quick Review</option>
                    <option value="deep">Deep Critique (Standard)</option>
                    <option value="technical">Technical Execution Analysis</option>
                    <option value="creative">Creative Direction & Storytelling</option>
                    <option value="composition">Composition & Rule of Thirds</option>
                    <option value="color">Color Harmony & Values</option>
                    <option value="character">Character & Figure Drawing</option>
                    <option value="calligraphy">Calligraphy & Line Flow</option>
                    <option value="design">Design & Visual Hierarchy</option>
                    <option value="thumbnail">Thumbnail & Small Scale Read</option>
                    <option value="typography">Typography & Lettering</option>
                    <option value="portfolio">Portfolio Continuity</option>
                  </select>
                </div>

                {/* Audience Level */}
                <div className="flex items-center gap-2">
                  <span className="text-purple-300 font-bold">Critique Tone:</span>
                  <div className="flex bg-slate-900 rounded-xl p-1 border border-purple-500/30">
                    <button
                      onClick={() => setAudienceLevel('beginner')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        audienceLevel === 'beginner'
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Beginner Friendly
                    </button>
                    <button
                      onClick={() => setAudienceLevel('pro')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        audienceLevel === 'pro'
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Master / Pro
                    </button>
                  </div>
                </div>

                {/* Toggle Artist Intentions Drawer */}
                <button
                  type="button"
                  onClick={() => setIsIntentionsOpen(!isIntentionsOpen)}
                  className="px-3 py-1.5 rounded-xl bg-purple-900/30 hover:bg-purple-900/50 text-purple-300 border border-purple-500/30 flex items-center gap-1.5 transition-all"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isIntentionsOpen ? 'Hide Goals' : 'Set Artist Intentions & Questions'}</span>
                </button>
              </div>

              {/* Artist Intentions Drawer */}
              {isIntentionsOpen && (
                <div className="pt-3 border-t border-purple-500/20 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in">
                  <div>
                    <label className="block text-[11px] font-semibold text-purple-300 mb-1">
                      What were you trying to express or achieve?
                    </label>
                    <input
                      type="text"
                      value={artistGoal}
                      onChange={(e) => setArtistGoal(e.target.value)}
                      placeholder="e.g. Dramatic nocturnal moonlight casting sharp rim lighting on character silhouette..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-purple-300 mb-1">
                      Specific question for Artemis
                    </label>
                    <input
                      type="text"
                      value={artistQuestion}
                      onChange={(e) => setArtistQuestion(e.target.value)}
                      placeholder="e.g. Is the focal path leading the eye correctly across the diagonal?"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-400"
                    />
                  </div>
                </div>
              )}

              {/* Action Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleRunAnalysis()}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-purple-950/60 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Artemis is Analyzing Image Elements...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Run Image-Specific Vision Consultation</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Analysis Results Display */}
          {analysisResult && (
            <div className="space-y-6 animate-in fade-in">
              {/* 1. What Artemis Observes (Identified Artwork Elements) */}
              {analysisResult.visibleElements && (
                <div className="rounded-3xl bg-slate-950/80 border border-purple-500/30 p-5 sm:p-6 shadow-2xl space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-purple-500/20">
                    <Eye className="w-4 h-4 text-sky-400" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Layer 1: What Artemis Observes (Image-Grounded Evidence)
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20">
                      <span className="text-slate-400 text-[10px] uppercase font-bold block">
                        Detected Medium
                      </span>
                      <span className="font-semibold text-purple-200 mt-0.5 block truncate">
                        {analysisResult.visibleElements.mediumDetected}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20">
                      <span className="text-slate-400 text-[10px] uppercase font-bold block">
                        Focal Zone
                      </span>
                      <span className="font-semibold text-purple-200 mt-0.5 block truncate">
                        {analysisResult.visibleElements.focalArea}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20">
                      <span className="text-slate-400 text-[10px] uppercase font-bold block">
                        Lighting Source & Shadows
                      </span>
                      <span className="font-semibold text-purple-200 mt-0.5 block truncate">
                        {analysisResult.visibleElements.lightingDirection}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20">
                      <span className="text-slate-400 text-[10px] uppercase font-bold block">
                        Atmospheric Mood
                      </span>
                      <span className="font-semibold text-purple-200 mt-0.5 block truncate">
                        {analysisResult.visibleElements.mood}
                      </span>
                    </div>
                  </div>

                  {/* Color Palette Swatches */}
                  {analysisResult.visibleElements.colorPalette && (
                    <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-purple-500/20 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs text-purple-300 font-bold">
                        <Palette className="w-3.5 h-3.5 text-amber-400" />
                        <span>Extracted Color Palette Swatches</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.visibleElements.colorPalette.map((color, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-purple-500/20 text-xs text-slate-200"
                          >
                            <span
                              className="w-4 h-4 rounded-full border border-white/30 shadow-sm"
                              style={{ backgroundColor: color }}
                            />
                            <span className="font-mono font-bold text-[11px]">{color}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Evidential Breakdown (Observed vs Inferred vs Uncertain) */}
                  {analysisResult.evidentialBreakdown && (
                    <div className="pt-3 border-t border-purple-500/20 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      {/* Observed Facts */}
                      <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 space-y-2">
                        <span className="text-emerald-300 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Directly Observed (Ground Truth)</span>
                        </span>
                        <ul className="space-y-1 text-slate-200 text-[11px]">
                          {analysisResult.evidentialBreakdown.observed?.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-emerald-400 font-bold">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Inferred Context */}
                      <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-sky-500/30 space-y-2">
                        <span className="text-sky-300 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inferred Context & Intent</span>
                        </span>
                        <ul className="space-y-1 text-slate-200 text-[11px]">
                          {analysisResult.evidentialBreakdown.inferred?.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-sky-400 font-bold">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Uncertain / Ambiguous */}
                      <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-amber-500/30 space-y-2">
                        <span className="text-amber-300 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Ambiguous / Uncertain</span>
                        </span>
                        <ul className="space-y-1 text-slate-200 text-[11px]">
                          {analysisResult.evidentialBreakdown.uncertain?.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-amber-400 font-bold">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Ultra Scoring Engine Dashboard Card */}
              {analysisResult.scoringEngine && (
                <div className="rounded-3xl bg-slate-950/90 border border-indigo-500/30 p-5 sm:p-6 shadow-2xl space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-500/20">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Artemis Ultra Multi-Dimensional Scoring Engine
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-purple-600/20 px-3.5 py-1.5 rounded-full border border-amber-400/30">
                      <span className="text-xs text-amber-200 font-semibold">Mastery Rating:</span>
                      <span className="text-sm font-black text-amber-300 font-mono">
                        {analysisResult.scoringEngine.overallScore} / 100
                      </span>
                    </div>
                  </div>

                  {/* 6 Core Dimensions Progress Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    {[
                      { label: 'Composition & Framing', score: analysisResult.scoringEngine.composition },
                      { label: 'Technical Execution', score: analysisResult.scoringEngine.technique },
                      { label: 'Color Gamut & Vibrancy', score: analysisResult.scoringEngine.color },
                      { label: 'Lighting & Form', score: analysisResult.scoringEngine.lighting },
                      { label: 'Originality & Resonance', score: analysisResult.scoringEngine.originality },
                      { label: 'Presentation & Polish', score: analysisResult.scoringEngine.presentation },
                    ].map((dim, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-slate-300 truncate">{dim.label}</span>
                          <span className="font-mono text-amber-300">{dim.score}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-sky-400 to-amber-400 transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.max(0, dim.score))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Strongest Aspect & Weakest Aspect */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1">
                      <span className="text-emerald-300 font-bold text-[10px] uppercase tracking-wider block">
                        🌟 Strongest Distinct Aspect
                      </span>
                      <p className="text-slate-200">{analysisResult.scoringEngine.strongestAspect}</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 space-y-1">
                      <span className="text-amber-300 font-bold text-[10px] uppercase tracking-wider block">
                        🎯 Highest Leverage Area for Growth
                      </span>
                      <p className="text-slate-200">{analysisResult.scoringEngine.weakestAspect}</p>
                    </div>
                  </div>

                  {/* Practice Exercise & Next Recommended Project */}
                  <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-3 text-xs">
                    <div className="space-y-1">
                      <span className="text-purple-300 font-bold uppercase tracking-wider text-[10px] block">
                        🏋️ Tailored Daily Practice Drill:
                      </span>
                      <p className="text-slate-200 leading-relaxed">
                        {analysisResult.scoringEngine.practiceExercise}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-purple-500/20 space-y-1">
                      <span className="text-amber-300 font-bold uppercase tracking-wider text-[10px] block">
                        🚀 Recommended Next Milestone Project:
                      </span>
                      <p className="text-slate-200 leading-relaxed">
                        {analysisResult.scoringEngine.recommendedNextProject}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Observed vs Intended Reality Check ("Bridge the Gap") */}
              {analysisResult.discrepancyAudit && (
                <div className="rounded-3xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 border border-purple-500/30 p-5 sm:p-6 shadow-2xl space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-purple-500/20">
                    <Lightbulb className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider">
                      Layer 2: Intention vs. Execution Audit & Roadmap
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-purple-500/20 space-y-1">
                      <span className="text-purple-300 font-bold uppercase text-[10px]">
                        What the Artist Intended
                      </span>
                      <p className="text-slate-300">
                        {analysisResult.discrepancyAudit.intendedGoal}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-purple-500/20 space-y-1">
                      <span className="text-purple-300 font-bold uppercase text-[10px]">
                        What is Actually Communicated
                      </span>
                      <p className="text-slate-300">
                        {analysisResult.discrepancyAudit.observedReality}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
                    <span className="font-bold text-amber-300 uppercase tracking-wider text-[11px] block">
                      Bridge the Gap Roadmap:
                    </span>
                    <p className="leading-relaxed">
                      {analysisResult.discrepancyAudit.bridgeTheGapAdvice}
                    </p>
                  </div>
                </div>
              )}

              {/* 3. Qualitative Assessment Rubrics with Region-Specific Reasoning */}
              {analysisResult.assessmentScores && analysisResult.assessmentScores.length > 0 && (
                <div className="rounded-3xl bg-slate-950/80 border border-purple-500/30 p-5 sm:p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-purple-500/20">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-400" />
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Artemis Qualitative Rubrics & Technical Adjustments
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-amber-300 font-bold">
                      Overall: {analysisResult.goddessRating.toFixed(1)} / 5.0
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {analysisResult.assessmentScores.map((score, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-[12px]">{score.aspect}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              score.rating === 'Masterful'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                                : score.rating === 'Excellent' || score.rating === 'Strong'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                            }`}
                          >
                            {score.rating}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed text-[11px]">
                          {score.reasoning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Multi-Mode Rough Reference Sketch Overlay */}
              <ArtemisSketchOverlay
                imageUrl={currentImage}
                artworkTitle={analysisResult.artworkTitle}
                svgOverlayCode={analysisResult.svgOverlayCode}
                sketchMode={sketchMode}
                onSketchModeChange={(mode) => {
                  setSketchMode(mode);
                  handleRunAnalysis(undefined, mode);
                }}
                isLoading={isAnalyzing}
              />

              {/* 5. Strengths & Critical Tweaks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-3xl bg-slate-950/80 border border-emerald-500/30 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Divine Strengths Observed</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-200">
                    {analysisResult.divineStrengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-3xl bg-slate-950/80 border border-amber-500/30 space-y-3">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                    <Sliders className="w-4 h-4" />
                    <span>Actionable Critical Tweaks</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-200">
                    {analysisResult.arrowCritiques.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Oracle Guidance */}
              {analysisResult.oracleGuidance && (
                <div className="p-5 rounded-3xl bg-gradient-to-r from-[#0C142E] to-[#141C42] border border-amber-400/30 shadow-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" />
                    <span>Artemis Sacred Word:</span>
                  </div>
                  <p className="text-xs sm:text-sm text-purple-100/90 italic font-medium leading-relaxed">
                    "{analysisResult.oracleGuidance}"
                  </p>
                </div>
              )}

              {/* Copy Notes */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleCopyNotes}
                  className="px-4 py-2 rounded-2xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-semibold flex items-center gap-2 transition-all"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedTakeaways ? 'Notes Copied to Clipboard!' : 'Copy Consultation Notes'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. PROMPT STUDIO & MATHEMATICAL TOOLS TAB */}
      {activeTab === 'prompt_studio' && <ArtemisPromptStudio />}

      {/* 3. SOCRATIC TRAINING COACH TAB */}
      {activeTab === 'training_coach' && (
        <ArtemisTrainingCoach
          selectedPost={selectedPost}
          customImageUrl={customDraftUrl}
        />
      )}

      {/* 3. STRUCTURED PRACTICE PLANNER TAB */}
      {activeTab === 'practice_planner' && <ArtemisPracticePlanner />}

      {/* 4. CREATIVE MUSE & PROMPT ORACLE TAB */}
      {activeTab === 'creative_muse' && <ArtemisCreativeMuse />}

      {/* 5. MARKETPLACE & SHOWCASE CURATOR TAB */}
      {activeTab === 'marketplace_kit' && (
        <ArtemisMarketplaceAssistant
          selectedPost={selectedPost}
          customImageUrl={customDraftUrl}
        />
      )}

      {/* 6. PORTFOLIO GROWTH TRAJECTORY TAB */}
      {activeTab === 'portfolio' && <ArtemisPortfolioReviewer />}

      {/* 7. ORACLE CHAT SANCTUARY TAB */}
      {activeTab === 'oracle_chat' && <ArtemisOracleChat />}

      {/* 8. HISTORY VIEWER TAB */}
      {activeTab === 'history' && <ArtemisHistoryViewer />}

      {/* 9. GREEK GODDESS LORE & ART PRINCIPLES TAB */}
      {activeTab === 'lore' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-slate-950/70 border border-purple-500/25 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-purple-500/20">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-amber-300 text-lg">
                🏛️
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  The Sacred Canon of Artemis: Classical Principles of Visual Mastery
                </h3>
                <p className="text-xs text-purple-200/80">
                  "Every artist has a light worth discovering." Timeless laws of composition, value structure, and dynamic kinetic flow.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/20 space-y-2">
                <span className="text-amber-300 font-bold uppercase text-[11px] block">
                  1. The Law of the Silver Bow (Flow)
                </span>
                <p className="text-slate-300 leading-relaxed">
                  Every composition requires an unbroken kinetic line of action. Before placing fine details, establish the primary curved vector that effortlessly guides the human eye across the canvas.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/20 space-y-2">
                <span className="text-sky-300 font-bold uppercase text-[11px] block">
                  2. The Moonlit Value Key (Contrast)
                </span>
                <p className="text-slate-300 leading-relaxed">
                  Color gets the credit, but value does all the work. Ensure your artwork reads unmistakably when converted to grayscale by restricting values into 3 distinct grouped tonal tiers.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/20 space-y-2">
                <span className="text-purple-300 font-bold uppercase text-[11px] block">
                  3. Edge Hierarchy & Lost Edges
                </span>
                <p className="text-slate-300 leading-relaxed">
                  Reserve razor-sharp hard edges strictly for the primary focal nexus. Allow secondary shadows and distant backgrounds to dissolve into soft, lost edges.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Studio Modal */}
      <ArtemisStudioModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedPost={selectedPost}
      />
    </div>
  );
};

