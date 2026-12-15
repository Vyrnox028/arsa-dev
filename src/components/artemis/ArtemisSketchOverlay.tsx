import React, { useState, useRef } from 'react';
import { ArtemisSketchMode } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import {
  Sliders,
  Eye,
  Download,
  Layers,
  Sparkles,
  RefreshCw,
  Palette,
  Maximize2
} from 'lucide-react';

interface ArtemisSketchOverlayProps {
  imageUrl: string;
  artworkTitle: string;
  svgOverlayCode?: string;
  sketchMode: ArtemisSketchMode;
  onSketchModeChange: (mode: ArtemisSketchMode) => void;
  isLoading?: boolean;
}

export const ArtemisSketchOverlay: React.FC<ArtemisSketchOverlayProps> = ({
  imageUrl,
  artworkTitle,
  svgOverlayCode,
  sketchMode,
  onSketchModeChange,
  isLoading = false
}) => {
  const [opacity, setOpacity] = useState<number>(75);
  const [wireframeColor, setWireframeColor] = useState<string>('#F59E0B'); // Amber gold default
  const [viewMode, setViewMode] = useState<'overlay' | 'side_by_side' | 'sketch_only'>('overlay');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const sketchModes: { id: ArtemisSketchMode; label: string; icon: string; desc: string }[] = [
    { id: 'gesture', label: 'Gesture & Flow', icon: '〰️', desc: 'Captures kinetic rhythm, line of action, and dynamic thrust.' },
    { id: 'construction', label: '3D Construction', icon: '🧊', desc: 'Breakdown into volumetric forms, perspective boxes, and cylinders.' },
    { id: 'line_art', label: 'Contour & Lines', icon: '✒️', desc: 'Clean weighted contours, silhouette boundaries, and cross-contours.' },
    { id: 'value', label: 'Value & Lighting', icon: '🌓', desc: 'Simplified 3-tone posterized light/shadow mass blockout.' },
    { id: 'composition', label: 'Harmonic Grid', icon: '📐', desc: 'Rule of thirds, golden ratio spiral, and focal eye paths.' }
  ];

  const wireframeColors = [
    { name: 'Celestial Gold', value: '#F59E0B' },
    { name: 'Moonlit Cyan', value: '#06B6D4' },
    { name: 'Pure Starlight', value: '#F8FAFC' },
    { name: 'Crimson Vector', value: '#F43F5E' },
    { name: 'Emerald Sage', value: '#10B981' }
  ];

  // Default fallback SVG if none returned
  const defaultSvg = `
    <svg viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <rect x="50" y="50" width="700" height="700" fill="none" stroke="${wireframeColor}" stroke-width="2" stroke-dasharray="8 4" opacity="0.6"/>
      <line x1="266" y1="50" x2="266" y2="750" stroke="${wireframeColor}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>
      <line x1="533" y1="50" x2="533" y2="750" stroke="${wireframeColor}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>
      <line x1="50" y1="266" x2="750" y2="266" stroke="${wireframeColor}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>
      <line x1="50" y1="533" x2="750" y2="533" stroke="${wireframeColor}" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>
      <circle cx="400" cy="380" r="140" fill="none" stroke="${wireframeColor}" stroke-width="3" opacity="0.85"/>
      <ellipse cx="400" cy="380" rx="200" ry="110" fill="none" stroke="${wireframeColor}" stroke-width="2" stroke-dasharray="6 3" opacity="0.7"/>
      <path d="M 200,600 Q 400,200 600,600" fill="none" stroke="${wireframeColor}" stroke-width="3" opacity="0.8"/>
      <circle cx="400" cy="350" r="12" fill="${wireframeColor}" opacity="0.9"/>
      <text x="420" y="355" fill="${wireframeColor}" font-size="14" font-family="sans-serif" font-weight="bold">Focal Center</text>
    </svg>
  `;

  const renderedSvg = (svgOverlayCode || defaultSvg).replace(/stroke="[^"]*"/g, `stroke="${wireframeColor}"`).replace(/fill="none"/g, 'fill="none"');

  const handleDownloadSvg = () => {
    soundEffects.playSuccess();
    const blob = new Blob([renderedSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `artemis_sketch_${sketchMode}_${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 rounded-3xl bg-slate-950/70 border border-purple-500/25 p-5 shadow-2xl">
      {/* Header controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-purple-500/20">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Rough Structural Reference Sketch Generator
            </h3>
            <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full font-bold">
              Multi-Layer
            </span>
          </div>
          <p className="text-xs text-purple-200/70 mt-0.5">
            Deconstruct anatomy, kinetic flow, and composition into actionable reference wireframes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Buttons */}
          <div className="flex p-1 bg-slate-900 rounded-xl border border-purple-500/30 text-xs">
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setViewMode('overlay');
              }}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                viewMode === 'overlay' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Overlay
            </button>
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setViewMode('side_by_side');
              }}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                viewMode === 'side_by_side' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => {
                soundEffects.playTap(1.0);
                setViewMode('sketch_only');
              }}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                viewMode === 'sketch_only' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Wireframe Only
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadSvg}
            className="px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
            title="Download SVG Vector Wireframe"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export SVG</span>
          </button>
        </div>
      </div>

      {/* Mode selection buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {sketchModes.map((mode) => {
          const isSelected = sketchMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                soundEffects.playTap(1.1);
                onSketchModeChange(mode.id);
              }}
              className={`p-2.5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                isSelected
                  ? 'bg-purple-900/40 border-amber-400/80 shadow-lg shadow-purple-950/60 ring-1 ring-amber-400/40'
                  : 'bg-slate-900/50 border-purple-500/20 hover:bg-slate-900 hover:border-purple-500/40'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-sm">{mode.icon}</span>
                <span className={`text-xs font-bold ${isSelected ? 'text-amber-300' : 'text-slate-200'}`}>
                  {mode.label}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight line-clamp-2">
                {mode.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Visual Canvas Stage */}
      <div
        ref={containerRef}
        className="relative rounded-2xl bg-slate-950 border border-purple-500/30 overflow-hidden min-h-[380px] flex items-center justify-center p-3"
      >
        {isLoading && (
          <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-xs text-purple-200 font-semibold tracking-wider uppercase">
              Artemis is drawing structural {sketchMode} reference layers...
            </p>
          </div>
        )}

        {/* OVERLAY VIEW */}
        {viewMode === 'overlay' && (
          <div className="relative w-full max-w-xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-purple-500/40 aspect-square flex items-center justify-center bg-black/60">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={artworkTitle}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-slate-500 text-xs">No image provided</div>
            )}

            {/* SVG Wireframe Overlay */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-150 flex items-center justify-center"
              style={{ opacity: opacity / 100 }}
              dangerouslySetInnerHTML={{ __html: renderedSvg }}
            />
          </div>
        )}

        {/* SIDE BY SIDE VIEW */}
        {viewMode === 'side_by_side' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <div className="rounded-xl overflow-hidden border border-purple-500/30 bg-black/60 aspect-square flex flex-col">
              <div className="px-3 py-1.5 bg-slate-900/80 border-b border-purple-500/20 text-[11px] font-bold text-slate-300">
                1. Original Artwork Reference
              </div>
              <div className="flex-1 flex items-center justify-center p-2">
                <img
                  src={imageUrl}
                  alt="Original"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-purple-500/30 bg-slate-950 aspect-square flex flex-col">
              <div className="px-3 py-1.5 bg-purple-950/60 border-b border-purple-500/20 text-[11px] font-bold text-amber-300 flex items-center justify-between">
                <span>2. Artemis {sketchMode.toUpperCase()} Sketch</span>
                <span className="text-[10px] font-mono text-purple-300">SVG Vectors</span>
              </div>
              <div
                className="flex-1 flex items-center justify-center p-2"
                dangerouslySetInnerHTML={{ __html: renderedSvg }}
              />
            </div>
          </div>
        )}

        {/* SKETCH ONLY VIEW */}
        {viewMode === 'sketch_only' && (
          <div className="w-full max-w-xl mx-auto rounded-xl overflow-hidden border border-purple-500/40 bg-slate-950 aspect-square flex items-center justify-center p-4">
            <div
              className="w-full h-full"
              dangerouslySetInnerHTML={{ __html: renderedSvg }}
            />
          </div>
        )}
      </div>

      {/* Overlay Toolset Adjusters */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-900/80 border border-purple-500/20 text-xs">
        {/* Opacity Slider */}
        <div className="flex items-center gap-3 min-w-[220px]">
          <div className="flex items-center gap-1.5 text-purple-300 font-semibold">
            <Sliders className="w-3.5 h-3.5" />
            <span>Overlay Opacity:</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-28 accent-amber-400 cursor-pointer"
          />
          <span className="font-mono text-amber-300 text-[11px] font-bold">{opacity}%</span>
        </div>

        {/* Wireframe Color Picker */}
        <div className="flex items-center gap-2">
          <span className="text-purple-300 font-semibold flex items-center gap-1">
            <Palette className="w-3.5 h-3.5" />
            <span>Wireframe Tint:</span>
          </span>
          <div className="flex items-center gap-1.5">
            {wireframeColors.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => {
                  soundEffects.playTap(1.2);
                  setWireframeColor(color.value);
                }}
                className={`w-5 h-5 rounded-full border transition-all ${
                  wireframeColor === color.value ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: color.value, borderColor: 'rgba(255,255,255,0.4)' }}
                title={color.name}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
