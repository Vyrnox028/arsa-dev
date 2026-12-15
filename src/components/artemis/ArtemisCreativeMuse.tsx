import React, { useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { ArtemisCreativeConcept } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Sparkles,
  Palette,
  Compass,
  Lightbulb,
  Copy,
  CheckCircle2,
  RefreshCw,
  Layers,
  BookOpen,
  ArrowRight
} from 'lucide-react';

export const ArtemisCreativeMuse: React.FC = () => {
  const { currentUser, addCustomCoins } = useArsa();

  const [theme, setTheme] = useState('Nocturnal Starlight Mythos');
  const [medium, setMedium] = useState('Digital Painting');
  const [stylePreferences, setStylePreferences] = useState('Luminous, Atmospheric, Chiaroscuro');
  const [isLoading, setIsLoading] = useState(false);
  const [concept, setConcept] = useState<ArtemisCreativeConcept | null>(null);
  const [copiedColorHex, setCopiedColorHex] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleGenerateConcept = async () => {
    setIsLoading(true);
    soundEffects.playArtemisBowRelease();

    try {
      const response = await fetch('/api/artemis/creative-brainstorm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme,
          medium,
          stylePreferences,
          artistName: currentUser?.displayName || 'Artisan'
        })
      });

      const data = await response.json();
      if (data && data.concept) {
        setConcept(data.concept);
        soundEffects.playArtemisHarp();
        addCustomCoins(5, 'Artemis Creative Muse Inspiration');
      }
    } catch (err) {
      console.error('Error generating concept:', err);
      soundEffects.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPaletteHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedColorHex(hex);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedColorHex(null), 2000);
  };

  const handleCopyFullPrompt = () => {
    if (!concept) return;
    const text = `🏹 Artemis Creative Concept: "${concept.conceptTitle}"\n` +
      `Tagline: ${concept.tagline}\n\n` +
      `Visual Description:\n${concept.visualDescription}\n\n` +
      `Composition Archetype: ${concept.compositionArchetype}\n` +
      `Lighting Scheme: ${concept.lightingScheme}\n` +
      `Story Hook: ${concept.storyHook}\n\n` +
      `Color Palette:\n${(concept.recommendedPalette || []).map(p => `• ${p.name}: ${p.hex}`).join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopiedPrompt(true);
    soundEffects.playSuccess();
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  return (
    <div className="space-y-6 rounded-3xl bg-[#090F24] border border-indigo-500/25 p-5 sm:p-7 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-purple-600 to-indigo-600 p-[1.5px] shadow-lg shrink-0">
            <div className="w-full h-full bg-[#080D1F] rounded-[14px] flex items-center justify-center text-amber-300 text-2xl">
              🔮
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-sky-300 text-[10px] font-black uppercase tracking-wider border border-purple-400/30 mb-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Creative Muse & Prompt Oracle</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <span>Artemis Creative Brainstormer</span>
            </h3>
            <p className="text-xs text-purple-200/80">
              Generate bespoke creative concepts, narrative hooks, harmonic color palettes, and composition schematics.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleGenerateConcept}
          disabled={isLoading}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs font-black flex items-center gap-2 shadow-lg disabled:opacity-50 transition-all tactile-btn shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Summoning Muse...</span>
            </>
          ) : (
            <>
              <Compass className="w-3.5 h-3.5" />
              <span>{concept ? 'Summon New Concept' : 'Ignite Creative Spark'}</span>
            </>
          )}
        </button>
      </div>

      {/* Input Parameters Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-indigo-500/20">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-1.5">
            Core Theme or Archetype:
          </label>
          <input
            type="text"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="e.g. Celestial Sanctuary, Cyberpunk Calligraphy"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-500/30 text-xs font-medium text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-300 mb-1.5">
            Artistic Medium:
          </label>
          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-500/30 text-xs font-medium text-white focus:outline-none focus:border-amber-400"
          >
            <option value="Digital Painting">Digital Painting</option>
            <option value="Traditional Brush & Ink">Traditional Brush & Ink</option>
            <option value="Modern Calligraphy & Lettering">Modern Calligraphy & Lettering</option>
            <option value="Concept Art & Worldbuilding">Concept Art & Worldbuilding</option>
            <option value="Character Design & Turnaround">Character Design & Turnaround</option>
            <option value="3D Art & Lighting Study">3D Art & Lighting Study</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
            Style & Atmosphere:
          </label>
          <input
            type="text"
            value={stylePreferences}
            onChange={(e) => setStylePreferences(e.target.value)}
            placeholder="e.g. Atmospheric, Cinematic, Lost Edges"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-500/30 text-xs font-medium text-white focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Concept Output View */}
      {!concept && !isLoading && (
        <div className="text-center py-12 px-4 rounded-2xl bg-slate-950/40 border border-dashed border-indigo-500/20 space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-500/10 flex items-center justify-center text-amber-300 text-3xl">
            ✨
          </div>
          <h4 className="text-sm font-bold text-white">The Muse Awaits Your Call</h4>
          <p className="text-xs text-purple-200/70 max-w-md mx-auto">
            Set your theme and medium above, then click "Ignite Creative Spark" to generate an original concept complete with color swatches, lighting blueprints, and compositional archetypes.
          </p>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-14 space-y-3">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
          <div className="text-xs font-bold text-purple-200">Artemis is channeling inspiration from the celestial constellations...</div>
        </div>
      )}

      {concept && !isLoading && (
        <div className="space-y-5 animate-fade-in">
          {/* Main Title & Tagline Banner */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0F1738] via-[#17224D] to-[#0A0F26] border border-indigo-500/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider">
                  ✧ Artemis Oracle Concept Blueprint
                </span>
                <h4 className="text-lg sm:text-2xl font-black text-white">{concept.conceptTitle}</h4>
                <p className="text-xs text-sky-200/90 italic font-medium">"{concept.tagline}"</p>
              </div>

              <button
                type="button"
                onClick={handleCopyFullPrompt}
                className="px-4 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-400/40 text-xs font-bold flex items-center gap-1.5 transition-all shadow-md tactile-btn shrink-0"
              >
                {copiedPrompt ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPrompt ? 'Copied Prompt!' : 'Copy Full Concept'}</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed pt-2 border-t border-indigo-500/20">
              {concept.visualDescription}
            </p>
          </div>

          {/* Color Palette Swatches */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-amber-400" />
                <span>Recommended Harmonic Swatches (Click to Copy HEX):</span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(concept.recommendedPalette || []).map((color, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCopyPaletteHex(color.hex)}
                  className="p-3 rounded-xl bg-slate-900 border border-indigo-500/20 hover:border-amber-400/50 transition-all flex flex-col items-center gap-2 group text-left tactile-btn"
                >
                  <div
                    className="w-full h-10 rounded-lg shadow-inner border border-white/10 group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: color.hex }}
                  />
                  <div className="w-full text-center">
                    <div className="text-[11px] font-bold text-white truncate">{color.name}</div>
                    <div className="text-[10px] text-purple-300 font-mono flex items-center justify-center gap-1 mt-0.5">
                      <span>{color.hex}</span>
                      {copiedColorHex === color.hex && (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Composition & Lighting Schema */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/20 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                <span>Compositional Archetype:</span>
              </span>
              <p className="text-xs text-purple-100/90 leading-relaxed">
                {concept.compositionArchetype}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/20 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Lighting & Temperature:</span>
              </span>
              <p className="text-xs text-purple-100/90 leading-relaxed">
                {concept.lightingScheme}
              </p>
            </div>
          </div>

          {/* Narrative Hook */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 to-indigo-950/40 border border-purple-500/30 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                Narrative & Story Hook:
              </span>
              <p className="text-xs text-purple-100/90 leading-relaxed">
                {concept.storyHook}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
