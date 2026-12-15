import React, { useState } from 'react';
import { ArtemisPromptFormula, ArtemisToolExecution } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Sparkles,
  Sliders,
  Copy,
  Check,
  Wand2,
  Calculator,
  Layers,
  BookOpen,
  RefreshCw,
  Target,
  Palette,
  Eye,
  Zap,
  Info,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

export const ArtemisPromptStudio: React.FC = () => {
  // Preset templates
  const presets = [
    {
      name: '🌙 Celestial Huntress',
      subject: 'A celestial huntress with a silver crescent bow and luminescent silver-tipped arrows',
      style: 'Cinematic fine-art concept illustration, painterly Sargent-inspired edge control, atmospheric Chiaroscuro',
      environment: 'Ancient marble ruins atop a mist-veiled nocturnal mountain peak under moonlight',
      lighting: 'Cold 6500K moonlight key from upper-left with warm 2700K starlight rim glow',
      aspectRatio: '16:9'
    },
    {
      name: '📜 Sacred Calligraphy Sanctum',
      subject: 'Master calligrapher drawing luminous celestial gold ink characters on aged parchment',
      style: 'Classical oriental brushwork meets baroque chiaroscuro with dramatic lost-and-found edges',
      environment: 'Zen moonlit temple interior with incense smoke drifting through lantern light',
      lighting: 'Warm amber lantern key light with subtle indigo moonbeam backdrop',
      aspectRatio: '4:3'
    },
    {
      name: '⚔️ Mythic Athenian Warrior',
      subject: 'Heroic Greek hoplite in classical contrapposto posture holding an ornate aegis shield',
      style: 'Classical oil painting aesthetic, Caravaggesque dramatic contrast and rich textures',
      environment: 'Dramatic seaside cliff at twilight with foaming Mediterranean waves crashing below',
      lighting: 'Late golden hour horizon sunset rim light with deep blue ambient shadows',
      aspectRatio: '2:3'
    }
  ];

  // 11-Part Formula state
  const [subject, setSubject] = useState(presets[0].subject);
  const [composition, setComposition] = useState('Dynamic Golden Spiral with 3-plane depth staging');
  const [viewpoint, setViewpoint] = useState('Low-angle dynamic heroic perspective (35mm equivalent)');
  const [pose, setPose] = useState('Poised drawing an arrow, weight on back foot with counter-tilt shoulders');
  const [environment, setEnvironment] = useState(presets[0].environment);
  const [lighting, setLighting] = useState(presets[0].lighting);
  const [materials, setMaterials] = useState('Weathered Grecian chiton with silk folds, hammered silver bracers, polished obsidian pedestal');
  const [colors, setColors] = useState('Nocturnal gamut: Deep indigo (#0B1020), celestial starlight gold (#FBBF24), ethereal cyan bounce');
  const [style, setStyle] = useState(presets[0].style);
  const [detail, setDetail] = useState('Intricate constellations stitched into fabric, micro-specular rim reflections, soft volumetric fog particles');
  const [mood, setMood] = useState('Mythic, serene, sublime, awe-inspiring, contemplative');
  const [negativePrompt, setNegativePrompt] = useState('blurry, low quality, oversaturated neon, distorted anatomy, extra limbs, bad proportions, watermark, text, signature, plastic skin, flat lighting, muddy values');
  const [aspectRatio, setAspectRatio] = useState('16:9');

  // Generation state
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesizedFormula, setSynthesizedFormula] = useState<ArtemisPromptFormula | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Tool states
  const [activeToolTab, setActiveToolTab] = useState<'prompt_synthesizer' | 'contrast_checker' | 'golden_ratio' | 'art_history'>('prompt_synthesizer');

  // Tool 1: Contrast
  const [fgHex, setFgHex] = useState('#FBBF24');
  const [bgHex, setBgHex] = useState('#0B1020');
  const [contrastResult, setContrastResult] = useState<any>(null);
  const [isCalculatingContrast, setIsCalculatingContrast] = useState(false);

  // Tool 2: Golden Ratio
  const [baseDimension, setBaseDimension] = useState<number>(1200);
  const [goldenResult, setGoldenResult] = useState<any>(null);

  // Tool 3: Art History
  const [historyTopic, setHistoryTopic] = useState('chiaroscuro');
  const [historyResult, setHistoryResult] = useState<any>(null);

  // Execute prompt synthesizer
  const handleSynthesizePrompt = async () => {
    setIsSynthesizing(true);
    soundEffects.playArtemisBowRelease();

    try {
      const res = await fetch('/api/artemis/prompt-synthesizer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          composition,
          viewpoint,
          pose,
          environment,
          lighting,
          materials,
          colors,
          style,
          detail,
          mood,
          negativePrompt,
          aspectRatio
        })
      });

      const data = await res.json();
      if (data.success && data.formula) {
        setSynthesizedFormula(data.formula);
        soundEffects.playSuccess();
      }
    } catch (err) {
      console.error('Prompt synthesis failed:', err);
      soundEffects.playError();
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Execute Contrast Tool
  const handleCalculateContrast = async () => {
    setIsCalculatingContrast(true);
    soundEffects.playTap(1.1);

    try {
      const res = await fetch('/api/artemis/tools/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName: 'calculate_contrast',
          args: { fgHex, bgHex }
        })
      });
      const data = await res.json();
      if (data.success) {
        setContrastResult(data.execution.result);
        soundEffects.playSuccess();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCalculatingContrast(false);
    }
  };

  // Execute Golden Ratio Tool
  const handleCalculateGolden = async () => {
    soundEffects.playTap(1.1);
    try {
      const res = await fetch('/api/artemis/tools/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName: 'calculate_golden_ratio',
          args: { baseDimension }
        })
      });
      const data = await res.json();
      if (data.success) {
        setGoldenResult(data.execution.result);
        soundEffects.playSuccess();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Execute Art History Lookup
  const handleArtHistoryLookup = async (topic: string) => {
    setHistoryTopic(topic);
    soundEffects.playTap(1.05);
    try {
      const res = await fetch('/api/artemis/tools/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName: 'art_history_lookup',
          args: { topic }
        })
      });
      const data = await res.json();
      if (data.success) {
        setHistoryResult(data.execution.result);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fullPromptText = synthesizedFormula
    ? synthesizedFormula.fullPrompt
    : `${subject}, ${composition}, ${viewpoint}, ${pose}, set in ${environment}, illuminated by ${lighting}, rendering ${materials}, chromatic palette of ${colors}, in the style of ${style}, featuring ${detail}, evoking a ${mood} atmosphere --ar ${aspectRatio}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fullPromptText);
    setCopiedPrompt(true);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="rounded-3xl bg-slate-950/70 border border-purple-500/25 p-5 sm:p-7 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-500/20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 via-purple-500 to-sky-400 p-[1.5px] shadow-lg">
            <div className="w-full h-full bg-[#090E20] rounded-[14px] flex items-center justify-center text-amber-300 text-xl font-black">
              ✨
            </div>
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>Artemis Studio & Mathematical Suite</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full font-black">
                11-Part Formula
              </span>
            </h2>
            <p className="text-xs text-purple-200/80">
              Synthesize zero-drift visual prompts and verify mathematical harmony with classical studio tools.
            </p>
          </div>
        </div>

        {/* Subtab Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-purple-500/20 overflow-x-auto scrollbar-none">
          {[
            { id: 'prompt_synthesizer', label: '11-Part Prompt Synthesizer', icon: Wand2 },
            { id: 'contrast_checker', label: 'WCAG Contrast', icon: Eye },
            { id: 'golden_ratio', label: 'Golden Ratio (Φ)', icon: Calculator },
            { id: 'art_history', label: 'Art History Lookup', icon: BookOpen }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeToolTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundEffects.playTap(1.05);
                  setActiveToolTab(tab.id as any);
                  if (tab.id === 'contrast_checker' && !contrastResult) handleCalculateContrast();
                  if (tab.id === 'golden_ratio' && !goldenResult) handleCalculateGolden();
                  if (tab.id === 'art_history' && !historyResult) handleArtHistoryLookup('chiaroscuro');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: 11-Part Formula Prompt Synthesizer */}
      {activeToolTab === 'prompt_synthesizer' && (
        <div className="space-y-6">
          {/* Preset Buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider block">
              Quick Concept Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    soundEffects.playTap(1.1);
                    setSubject(preset.subject);
                    setStyle(preset.style);
                    setEnvironment(preset.environment);
                    setLighting(preset.lighting);
                    setAspectRatio(preset.aspectRatio);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-purple-950/60 border border-purple-500/20 text-xs font-semibold text-purple-200 transition-all flex items-center gap-1.5"
                >
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 11 Formula Grid Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
            {/* 1. Subject */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                1. Subject (Core Entity)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 2. Composition */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                2. Composition (Geometric Flow)
              </label>
              <input
                type="text"
                value={composition}
                onChange={(e) => setComposition(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 3. Viewpoint */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                3. Viewpoint (Perspective/Camera)
              </label>
              <input
                type="text"
                value={viewpoint}
                onChange={(e) => setViewpoint(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 4. Pose */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                4. Pose (Kinetic Action)
              </label>
              <input
                type="text"
                value={pose}
                onChange={(e) => setPose(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 5. Environment */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                5. Environment (Atmosphere/Layering)
              </label>
              <input
                type="text"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 6. Lighting */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                6. Lighting (Key, Rim, Falloff)
              </label>
              <input
                type="text"
                value={lighting}
                onChange={(e) => setLighting(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 7. Materials */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                7. Materials & Textures
              </label>
              <input
                type="text"
                value={materials}
                onChange={(e) => setMaterials(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 8. Colors */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                8. Color Gamut & Harmony
              </label>
              <input
                type="text"
                value={colors}
                onChange={(e) => setColors(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 9. Style */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                9. Style & Art Direction
              </label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 10. Detail */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                10. Detail & Micro-Elements
              </label>
              <input
                type="text"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* 11. Mood */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                11. Mood & Resonance
              </label>
              <input
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* Aspect Ratio */}
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-1">
              <label className="text-[10px] font-black text-amber-300 uppercase tracking-wider block">
                Aspect Ratio
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-500/30 text-slate-100 text-xs focus:border-purple-400 focus:outline-none"
              >
                <option value="16:9">16:9 (Cinematic Landscape)</option>
                <option value="9:16">9:16 (Story / Mobile Vertical)</option>
                <option value="1:1">1:1 (Square Canvas)</option>
                <option value="4:5">4:5 (Classic Portrait)</option>
                <option value="21:9">21:9 (Ultra-wide Panoramic)</option>
              </select>
            </div>
          </div>

          {/* Synthesize Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSynthesizePrompt}
              disabled={isSynthesizing}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold text-xs flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all"
            >
              {isSynthesizing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing 11-Part Formula...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>Synthesize Production Prompt</span>
                </>
              )}
            </button>
          </div>

          {/* Generated Output Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0C132C] to-[#121B3E] border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Synthesized Master Prompt:</span>
              </div>
              <button
                onClick={copyToClipboard}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Full Prompt</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs sm:text-sm text-purple-100 font-mono leading-relaxed p-3.5 rounded-xl bg-black/40 border border-purple-500/20">
              {fullPromptText}
            </p>

            {/* Negative Prompt */}
            <div className="space-y-1 pt-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Recommended Negative Weights:
              </span>
              <p className="text-xs text-rose-300/80 font-mono bg-black/30 p-2.5 rounded-xl border border-rose-500/20">
                {negativePrompt}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: WCAG Color Contrast Checker */}
      {activeToolTab === 'contrast_checker' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-2">
              <label className="text-xs font-bold text-purple-300 block">
                Foreground / Text Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-white/20"
                />
                <input
                  type="text"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-purple-500/30 text-white font-mono text-xs"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-2">
              <label className="text-xs font-bold text-purple-300 block">
                Background / Ambient Canvas Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-white/20"
                />
                <input
                  type="text"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-purple-500/30 text-white font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleCalculateContrast}
              disabled={isCalculatingContrast}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Calculate WCAG Contrast Ratio</span>
            </button>
          </div>

          {contrastResult && (
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-purple-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-bold block">Contrast Ratio</span>
                  <span className="text-3xl font-black text-amber-300 font-mono">
                    {contrastResult.formattedRatio}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {contrastResult.wcagAA?.normalText ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Passes WCAG AA (Normal & Large)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Low Contrast ({contrastResult.status})</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Live Preview Box */}
              <div
                className="p-5 rounded-xl border border-white/10 text-center space-y-1 shadow-inner"
                style={{ backgroundColor: bgHex, color: fgHex }}
              >
                <p className="text-base font-bold">The quick brown fox jumps over the lazy dog</p>
                <p className="text-xs opacity-90">Sample body text line testing optical luminance and readability.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Golden Ratio Calculator */}
      {activeToolTab === 'golden_ratio' && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/20 space-y-3">
            <label className="text-xs font-bold text-purple-300 block">
              Enter Canvas Base Dimension (Width or Height in Pixels):
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                value={baseDimension}
                onChange={(e) => setBaseDimension(Number(e.target.value) || 800)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-purple-500/30 text-white font-mono text-xs"
              />
              <button
                onClick={handleCalculateGolden}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Calculate Φ Bounds</span>
              </button>
            </div>
          </div>

          {goldenResult && (
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-purple-500/30 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Golden Long (x 1.618)</span>
                  <span className="text-base font-mono font-bold text-amber-300 mt-1 block">
                    {goldenResult.goldenLong} px
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Golden Short (/ 1.618)</span>
                  <span className="text-base font-mono font-bold text-amber-300 mt-1 block">
                    {goldenResult.goldenShort} px
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Golden Focal X (0.382)</span>
                  <span className="text-base font-mono font-bold text-sky-300 mt-1 block">
                    {goldenResult.goldenFocalPointX} px
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20">
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Golden Focal Y (0.618)</span>
                  <span className="text-base font-mono font-bold text-sky-300 mt-1 block">
                    {goldenResult.goldenFocalPointY} px
                  </span>
                </div>
              </div>

              <p className="text-xs text-purple-200/90 italic bg-purple-950/30 p-3 rounded-xl border border-purple-500/20">
                {goldenResult.recommendation}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Classical Art History Lookup */}
      {activeToolTab === 'art_history' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'chiaroscuro', label: 'Chiaroscuro (Light & Shadow)' },
              { id: 'contrapposto', label: 'Contrapposto (Dynamic Figure Weight)' },
              { id: 'sfumato', label: 'Sfumato (Soft Smoke-like Transitions)' },
              { id: 'golden_ratio', label: 'Golden Spiral & Harmony' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleArtHistoryLookup(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  historyTopic === item.id
                    ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-purple-500/20'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {historyResult && (
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-purple-500/30 space-y-3.5">
              <h3 className="text-base font-black text-amber-300">{historyResult.name}</h3>
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-purple-300 uppercase">Pioneering Masters:</span>
                <p className="text-xs text-slate-200 font-semibold">{historyResult.pioneers?.join(', ')}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-purple-300 uppercase">Core Principle:</span>
                <p className="text-xs text-slate-300 leading-relaxed">{historyResult.corePrinciple}</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1">
                <span className="text-[11px] font-bold text-amber-300 uppercase block">Practical Studio Rule:</span>
                <p className="text-xs text-amber-200 leading-relaxed">{historyResult.practicalRule}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
