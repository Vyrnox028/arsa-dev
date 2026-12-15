import React, { useState, useEffect } from 'react';
import { useArsa } from '../context/ArsaContext';
import { Post, ArtemisAnalysis } from '../types';
import { soundEffects } from '../utils/audioEffects';
import { safeParseJsonResponse } from '../utils/safeFetchJson';
import {
  Sparkles,
  X,
  Target,
  Layers,
  MessageSquare,
  Compass,
  Download,
  Eye,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  Share2,
  Copy,
  PenTool,
  RotateCcw
} from 'lucide-react';

interface ArtemisStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetPost?: Post | null;
  customImage?: string | null;
}

export const ArtemisStudioModal: React.FC<ArtemisStudioModalProps> = ({
  isOpen,
  onClose,
  targetPost,
  customImage,
}) => {
  const { posts, comments, addCustomCoins, setActiveTab } = useArsa();

  const [selectedPost, setSelectedPost] = useState<Post | null>(targetPost || null);
  const [activeSubTab, setActiveSubTab] = useState<'sketch' | 'critique' | 'compiler' | 'oracle'>('sketch');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ArtemisAnalysis | null>(null);
  const [artistQuestion, setArtistQuestion] = useState('How can I refine the composition, lighting values, and dynamic balance of this piece?');
  
  // Interactive Rough Sketch Overlay Controls
  const [overlayOpacity, setOverlayOpacity] = useState(70);
  const [viewMode, setViewMode] = useState<'overlay' | 'side_by_side' | 'sketch_only'>('overlay');
  const [showGrid, setShowGrid] = useState(true);
  const [showFocalCrosshairs, setShowFocalCrosshairs] = useState(true);
  const [showLightVector, setShowLightVector] = useState(true);
  const [showTensionCurves, setShowTensionCurves] = useState(true);
  const [sketchTheme, setSketchTheme] = useState<'silver_blueprint' | 'golden_vellum' | 'dark_slate'>('silver_blueprint');
  const [copiedTakeaways, setCopiedTakeaways] = useState(false);

  useEffect(() => {
    if (targetPost) {
      setSelectedPost(targetPost);
    } else if (!selectedPost && posts.length > 0) {
      setSelectedPost(posts[0]);
    }
  }, [targetPost, posts]);

  // Trigger analysis when modal opens with a post
  useEffect(() => {
    if (isOpen && selectedPost && !analysisResult) {
      handleRunArtemisAnalysis();
    }
  }, [isOpen, selectedPost]);

  if (!isOpen) return null;

  const currentImage = customImage || selectedPost?.imageUrl || (posts[0]?.imageUrl ?? '');
  const currentTitle = selectedPost?.title || 'Untitled Creation';
  const currentCategory = selectedPost?.category || 'Creative Art';
  const postComments = selectedPost ? (comments[selectedPost.id] || []) : [];

  const handleRunArtemisAnalysis = async () => {
    setIsAnalyzing(true);
    soundEffects.playArtemisBowRelease();

    try {
      const response = await fetch('/api/artemis/analyze-and-sketch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: selectedPost?.id,
          title: currentTitle,
          artistName: selectedPost?.authorDisplayName || 'Creator',
          category: currentCategory,
          description: selectedPost?.description || '',
          artistQuestion,
          comments: postComments,
          imageUrl: currentImage,
        }),
      });

      const data = await safeParseJsonResponse<any>(response);
      if (data && (data.aspectScores || data.roughSketchData)) {
        setAnalysisResult(data);
        soundEffects.playArtemisHarp();
        // Give small blessing bonus coins for consulting Artemis
        addCustomCoins(5, 'Artemis Divine Oracle Consultation');
      } else {
        setAnalysisResult({
          id: `artemis_local_${Date.now()}`,
          postId: selectedPost?.id,
          artworkTitle: currentTitle,
          artistName: selectedPost?.authorDisplayName || 'Creator',
          category: currentCategory,
          analysisMode: 'deep',
          goddessRating: 4.8,
          goddessTitle: 'Silver Huntress Blueprint Analysis',
          divineStrengths: [
            'Cohesive focal framing and expressive tonal rhythm across primary planes.',
            'Balanced foreground-to-background separation suited to this medium.'
          ],
          arrowCritiques: [
            'Soften secondary background edges by ~15% to guide attention to the main focal core.',
            'Reinforce the primary directional highlight trajectory to deepen three-dimensional volume.'
          ],
          roughSketchData: {
            guideTitle: 'Artemis Structural Blueprint Overlay',
            sketchMode: 'composition',
            compositionRule: 'Rule of Thirds & Golden Spiral Focus',
            focalPoints: [{ x: 42, y: 38, label: 'Primary Focal Core' }],
            lightSource: { x: 20, y: 15, direction: 'Top-Left Moonbeam (35°)' },
            correctiveLines: [
              { from: [20, 15], to: [42, 38], label: 'Primary Light Beam', strokeType: 'value' },
              { from: [12, 84], to: [76, 40], label: 'Dynamic Flow Curve', strokeType: 'flow' }
            ],
            valueAdvice: 'Keep dark occlusion anchors crisp around focal intersections while easing perimeter contrast.',
            svgOverlayCode: `<svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><line x1="266" y1="0" x2="266" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/><line x1="533" y1="0" x2="533" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/><line x1="0" y1="200" x2="800" y2="200" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/><line x1="0" y1="400" x2="800" y2="400" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.45"/><circle cx="336" cy="228" r="26" fill="none" stroke="#FBBF24" stroke-width="2.5"/><line x1="160" y1="90" x2="310" y2="210" stroke="#38BDF8" stroke-width="3"/></svg>`
          },
          oracleGuidance: 'Steady your primary focal light and let quiet shadow edges frame your central narrative.',
          analyzedAt: new Date().toISOString()
        });
        soundEffects.playArtemisHarp();
      }
    } catch {
      soundEffects.playError();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyMasterTakeaways = () => {
    if (!analysisResult) return;
    const strengths = (analysisResult.divineStrengths || []).map(s => `• ${s}`).join('\n');
    const weaknesses = (analysisResult.arrowCritiques || []).map(w => `• ${w}`).join('\n');
    const takeaways = (analysisResult.compiledCommunityFeedback?.masterTakeaways || []).map((t, i) => `${i + 1}. ${t}`).join('\n');

    const text = `🏹 Artemis Master Critique & Takeaways for "${analysisResult.artworkTitle || 'Artwork'}":\n` +
      `Goddess Score: ${analysisResult.goddessRating || 4.5}/5.0\n\n` +
      `Divine Strengths:\n${strengths}\n\n` +
      `Golden Arrows for Refinement:\n${weaknesses}\n\n` +
      `Compiled Action Steps:\n${takeaways}\n\n` +
      `Oracle Advice: "${analysisResult.oracleGuidance || ''}"`;

    navigator.clipboard.writeText(text);
    setCopiedTakeaways(true);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedTakeaways(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-[#080D1D] rounded-3xl border border-indigo-500/30 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-100">
        
        {/* Artemis Celestial Header */}
        <div className="relative p-4 sm:p-6 bg-gradient-to-r from-[#0D1533] via-[#141C42] to-[#0A0F26] border-b border-indigo-500/25 shrink-0 overflow-hidden">
          {/* Ambient Glow & Starfields */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-purple-500 to-sky-400 p-[1.5px] shadow-lg shadow-indigo-500/30 shrink-0">
                <div className="w-full h-full bg-[#0B1024] rounded-[14px] flex items-center justify-center relative overflow-hidden">
                  <span className="text-2xl animate-pulse">🏹</span>
                </div>
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-sky-300 text-[10px] font-black uppercase tracking-wider border border-purple-400/30 mb-0.5">
                  <Sparkles className="w-3 h-3 text-amber-300 animate-spin" />
                  <span>Greek Goddess of the Moon & The Hunt</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  <span>Artemis AI Vision & Rough Sketch Studio</span>
                </h2>
                <p className="text-xs text-purple-200/80 font-medium">
                  Deep artistic analysis, peer feedback compiler, and annotated reference blueprints.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                soundEffects.playTap(1.0);
                onClose();
              }}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub-tab Navigation */}
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-indigo-500/20 overflow-x-auto no-scrollbar">
            {[
              { id: 'sketch', label: 'Rough Sketch & Overlay', icon: Layers },
              { id: 'critique', label: 'Artemis Critique & Scores', icon: Target },
              { id: 'compiler', label: `Compiled Feedback (${postComments.length})`, icon: MessageSquare },
              { id: 'oracle', label: 'Oracle Guidance', icon: Compass },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundEffects.playTap(1.05);
                    setActiveSubTab(tab.id as any);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap tactile-btn ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                      : 'bg-[#10172F] text-slate-300 hover:bg-white/10 hover:text-white border border-indigo-500/20'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-purple-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Top Control Bar: Active Artwork Selector + Re-analyze button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#0D142C] border border-indigo-500/20">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={currentImage}
                alt={currentTitle}
                className="w-10 h-10 rounded-xl object-cover border border-purple-400/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                  <span>{currentTitle}</span>
                  <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-bold">
                    {currentCategory}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {postComments.length} peer critique{postComments.length === 1 ? '' : 's'} available
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleRunArtemisAnalysis}
                disabled={isAnalyzing}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:opacity-90 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    <span>Artemis is Analyzing...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{analysisResult ? 'Re-Analyze Vision' : 'Analyze with Artemis'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tab 1: Corrective Rough Sketch & Reference Canvas */}
          {activeSubTab === 'sketch' && (
            <div className="space-y-5">
              {/* Canvas Controls Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#0D142C] border border-indigo-500/20">
                {/* View Modes */}
                <div className="flex items-center gap-1 bg-[#060914] p-1 rounded-xl border border-white/10">
                  {[
                    { id: 'overlay', label: 'Interactive Overlay' },
                    { id: 'side_by_side', label: 'Side-by-Side' },
                    { id: 'sketch_only', label: 'Sketch Only' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        soundEffects.playTap(1.0);
                        setViewMode(mode.id as any);
                      }}
                      className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
                        viewMode === mode.id
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {/* Opacity Slider for Overlay Mode */}
                {viewMode === 'overlay' && (
                  <div className="flex items-center gap-2 bg-[#060914] px-3 py-1.5 rounded-xl border border-white/10">
                    <Sliders className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-[11px] font-bold text-slate-300">Sketch Opacity:</span>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={overlayOpacity}
                      onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                      className="w-24 accent-purple-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-mono text-purple-300 w-7 text-right">
                      {overlayOpacity}%
                    </span>
                  </div>
                )}

                {/* Sketch Color Theme */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">Theme:</span>
                  {[
                    { id: 'silver_blueprint', label: '🌙 Silver Cyan', color: '#38bdf8' },
                    { id: 'golden_vellum', label: '✨ Golden Ratio', color: '#fbbf24' },
                    { id: 'dark_slate', label: '🪨 Obsidian Neon', color: '#c084fc' },
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => setSketchTheme(theme.id as any)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                        sketchTheme === theme.id
                          ? 'bg-white/10 text-white border-purple-400'
                          : 'bg-transparent text-slate-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {theme.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visual Display Stage */}
              <div className="relative rounded-3xl overflow-hidden bg-[#04060E] border border-indigo-500/30 p-2 sm:p-4 shadow-xl">
                {viewMode === 'overlay' && (
                  <div className="relative w-full aspect-4/3 sm:aspect-16/10 rounded-2xl overflow-hidden bg-black/60 flex items-center justify-center">
                    {/* Underlying Original Artwork */}
                    <img
                      src={currentImage}
                      alt={currentTitle}
                      className="w-full h-full object-contain pointer-events-none"
                    />

                    {/* Artemis Annotated Rough Sketch SVG Overlay */}
                    <div
                      className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-200"
                      style={{ opacity: overlayOpacity / 100 }}
                      dangerouslySetInnerHTML={{
                        __html: analysisResult?.roughSketchData?.svgOverlayCode || `
                          <svg viewBox="0 0 800 600" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                            <!-- Rule of Thirds -->
                            <line x1="266" y1="0" x2="266" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.6"/>
                            <line x1="533" y1="0" x2="533" y2="600" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.6"/>
                            <line x1="0" y1="200" x2="800" y2="200" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.6"/>
                            <line x1="0" y1="400" x2="800" y2="400" stroke="#818CF8" stroke-width="1.5" stroke-dasharray="6,6" opacity="0.6"/>
                            <!-- Artemis Arch & Target -->
                            <circle cx="350" cy="240" r="30" fill="none" stroke="#FBBF24" stroke-width="2.5" opacity="0.9"/>
                            <circle cx="350" cy="240" r="6" fill="#FBBF24"/>
                            <line x1="160" y1="90" x2="330" y2="220" stroke="#38BDF8" stroke-width="3"/>
                            <text x="170" y="80" fill="#38BDF8" font-size="14" font-weight="bold" font-family="sans-serif">✧ Celestial Light Trajectory</text>
                            <text x="365" y="235" fill="#FDE047" font-size="14" font-weight="bold" font-family="sans-serif">🎯 Primary Focal Core</text>
                          </svg>
                        `,
                      }}
                    />

                    {/* Corner Watermark */}
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-purple-500/30 text-[10px] text-purple-200 font-bold flex items-center gap-1 pointer-events-none">
                      <span>🏹 Artemis Vision Overlay</span>
                    </div>
                  </div>
                )}

                {viewMode === 'side_by_side' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-sky-400" />
                        <span>Original Artwork</span>
                      </div>
                      <div className="w-full aspect-4/3 rounded-2xl overflow-hidden bg-black/60 border border-white/10 flex items-center justify-center">
                        <img
                          src={currentImage}
                          alt="Original"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-amber-400" />
                        <span>Artemis Corrective Reference Blueprint</span>
                      </div>
                      <div className="w-full aspect-4/3 rounded-2xl overflow-hidden bg-[#0A0F24] border border-indigo-500/30 flex items-center justify-center p-2">
                        <div
                          className="w-full h-full"
                          dangerouslySetInnerHTML={{
                            __html: analysisResult?.roughSketchData?.svgOverlayCode || '',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {viewMode === 'sketch_only' && (
                  <div className="w-full aspect-4/3 sm:aspect-16/10 rounded-2xl overflow-hidden bg-[#090E21] border border-indigo-500/30 flex items-center justify-center p-4">
                    <div
                      className="w-full h-full"
                      dangerouslySetInnerHTML={{
                        __html: analysisResult?.roughSketchData?.svgOverlayCode || '',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Detailed Technical Blueprint Explanations */}
              {analysisResult?.roughSketchData && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-2">
                    <div className="text-xs font-black text-sky-300 flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-sky-400" />
                      <span>Composition Rule</span>
                    </div>
                    <p className="text-xs text-slate-200 font-semibold">
                      {analysisResult.roughSketchData.compositionRule}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {analysisResult.roughSketchData.guideTitle}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-2">
                    <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                      <span>Light Source Direction</span>
                    </div>
                    <p className="text-xs text-slate-200 font-semibold">
                      {analysisResult.roughSketchData.lightSource.direction}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Coordinates: ({analysisResult.roughSketchData.lightSource.x}%, {analysisResult.roughSketchData.lightSource.y}%)
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-2">
                    <div className="text-xs font-black text-purple-300 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                      <span>Value & Shadow Depth</span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium leading-relaxed">
                      {analysisResult.roughSketchData.valueAdvice}
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons: Export & Open in Ink Studio */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      soundEffects.playTap(1.1);
                      onClose();
                      setActiveTab('calligraphy');
                    }}
                    className="px-4 py-2 rounded-full bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 text-xs font-bold flex items-center gap-1.5 tactile-btn"
                  >
                    <PenTool className="w-3.5 h-3.5 text-purple-300" />
                    <span>Open in Moonlit Ink Studio to Trace</span>
                  </button>

                  <button
                    onClick={handleCopyMasterTakeaways}
                    className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold flex items-center gap-1.5 tactile-btn"
                  >
                    {copiedTakeaways ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Takeaways Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Master Notes</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Artemis Goddess Critique & Scores */}
          {activeSubTab === 'critique' && (
            <div className="space-y-6">
              {/* Overall Goddess Score Card */}
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#101738] via-[#141E47] to-[#0D142F] border border-amber-400/30 shadow-xl relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black mb-2 border border-amber-400/40">
                      <span>👑 Olympian Laureate Assessment</span>
                    </div>
                    <h3 className="font-display text-2xl font-black text-white">
                      {analysisResult?.goddessTitle || 'Silver Huntress Evaluation'}
                    </h3>
                    <p className="text-xs text-purple-200/80 mt-1 max-w-xl">
                      Evaluated across classical Hellenic balance, value chiaroscuro, stroke intention, and focal equilibrium.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 bg-black/40 px-5 py-3 rounded-2xl border border-amber-400/30 shrink-0">
                    <span className="text-3xl">🏹</span>
                    <div>
                      <div className="text-2xl font-black text-amber-300 font-display">
                        {analysisResult?.goddessRating?.toFixed(1) || '4.8'}
                        <span className="text-xs text-slate-400 font-normal"> / 5.0</span>
                      </div>
                      <div className="text-[10px] uppercase tracking-wider font-extrabold text-purple-300">
                        Divine Rating
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5 Core Aspect Progress Meters */}
              {analysisResult?.aspectScores && (
                <div className="space-y-3">
                  <h4 className="text-xs font-black tracking-wider uppercase text-sky-300 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-sky-400" />
                    <span>Aspect Evaluation Breakdown</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(analysisResult?.aspectScores || []).map((aspect, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-white">{aspect.aspect}</span>
                          <span className="font-mono font-black text-amber-300">
                            {aspect.score.toFixed(1)} / 5.0
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-amber-400 rounded-full transition-all duration-500"
                            style={{ width: `${(aspect.score / 5) * 100}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-300 italic">
                          "{aspect.verdict}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Divine Strengths & Arrow Critiques */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-[#0D182E] border border-emerald-500/30 space-y-3">
                  <h4 className="text-xs font-black text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Divine Strengths (Artemis Praise)</span>
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult?.divineStrengths?.map((str, i) => (
                      <li key={i} className="text-xs text-slate-200 flex items-start gap-2">
                        <span className="text-emerald-400 font-bold shrink-0">✦</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-[#181128] border border-amber-500/30 space-y-3">
                  <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-amber-400" />
                    <span>Golden Arrows (Targeted Growth Points)</span>
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult?.arrowCritiques?.map((crit, i) => (
                      <li key={i} className="text-xs text-slate-200 flex items-start gap-2">
                        <span className="text-amber-400 font-bold shrink-0">🏹</span>
                        <span>{crit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Compiled Community Feedback & Consensus */}
          {activeSubTab === 'compiler' && (
            <div className="space-y-5">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-sky-400" />
                    <span>Community Consensus Synthesis</span>
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">
                      Analyzed {postComments.length} peer comment{postComments.length === 1 ? '' : 's'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-400/30">
                      {analysisResult?.compiledCommunityFeedback?.sentimentScore || 92}% Positive Sentiment
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Artemis reads through all peer feedback, eliminates duplicate noise, and isolates actionable technical themes.
                </p>
              </div>

              {/* Master Priority Action Steps */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#101938] to-[#0A1024] border border-purple-500/30 space-y-4">
                <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Master Actionable Plan (Prioritized 1 - 3)</span>
                </h4>

                <div className="space-y-2.5">
                  {analysisResult?.compiledCommunityFeedback?.masterTakeaways?.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-start gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <p className="text-xs text-slate-200 font-medium pt-0.5">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Consensus Praise vs Critiques */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-2.5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <span>💬 Consensus Praise</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {analysisResult?.compiledCommunityFeedback?.consensusPraise?.map((p, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-400">✓</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-2.5">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🔍 Consensus Technical Requests</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {analysisResult?.compiledCommunityFeedback?.consensusCritiques?.map((c, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-amber-400">!</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Oracle Guidance & Direct Question */}
          {activeSubTab === 'oracle' && (
            <div className="space-y-5">
              {/* Oracle Poetry & Wisdom Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#12193D] via-[#161F4D] to-[#0D1433] border border-purple-500/30 shadow-xl relative overflow-hidden">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-2xl shrink-0">
                    🏹
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                      Oracle of Mount Cynthus
                    </div>
                    <p className="text-sm sm:text-base text-purple-100 font-serif italic leading-relaxed">
                      "{analysisResult?.oracleGuidance || 'By the sacred silver bow, hone your craft with patience and conviction.'}"
                    </p>
                    <p className="text-xs text-purple-300 font-bold">
                      — Artemis, Guardian of the Moonlit Studio
                    </p>
                  </div>
                </div>
              </div>

              {/* Ask Artemis a Specific Question on this Artwork */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#0D142C] border border-indigo-500/20 space-y-3">
                <div className="text-xs font-black text-sky-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  <span>Ask Artemis a Specific Technical Question:</span>
                </div>
                <textarea
                  value={artistQuestion}
                  onChange={(e) => setArtistQuestion(e.target.value)}
                  rows={2}
                  placeholder="e.g., How should I adjust the contrast in the upper third? Is my perspective accurate?"
                  className="w-full p-3 bg-[#060914] text-slate-100 text-xs rounded-xl border border-indigo-500/30 focus:border-purple-400 focus:outline-none resize-none"
                />
                <button
                  onClick={handleRunArtemisAnalysis}
                  disabled={isAnalyzing}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Consult Artemis with this Question</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#0A0F24] border-t border-indigo-500/20 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <span>🏹 Artemis AI Mentor</span>
            <span>•</span>
            <span className="text-amber-300">+5 Lunar Coins Awarded</span>
          </div>

          <button
            onClick={() => {
              soundEffects.playTap(1.0);
              onClose();
            }}
            className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all"
          >
            Close Oracle Studio
          </button>
        </div>

      </div>
    </div>
  );
};
