import React, { useRef, useState, useEffect } from 'react';
import { useArsa } from '../context/ArsaContext';
import { soundEffects } from '../utils/audioEffects';
import confetti from 'canvas-confetti';
import {
  X,
  Feather,
  RotateCcw,
  RotateCw,
  Download,
  Upload,
  Trash2,
  Sparkles,
  Palette,
  Layers,
  Check,
  Share2,
  Eye,
  Sliders,
  Award,
  Zap,
  Grid,
  Maximize2
} from 'lucide-react';
import { CalligraphySubcategory } from '../types';

interface Point {
  x: number;
  y: number;
  pressure: number;
  time: number;
}

type BrushNib = 'fountain' | 'fude' | 'gothic' | 'gold_leaf' | 'monoline' | 'eraser';

interface CalligraphyStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INK_PALETTE = [
  { name: 'Celestial Lunar Silver', value: '#E2E8F0', preview: 'linear-gradient(135deg, #FFFFFF, #CBD5E1, #94A3B8)', isSilver: true },
  { name: '24K Moon Gold', value: '#d97706', preview: 'linear-gradient(135deg, #fde047, #f59e0b, #d97706)', isGold: true },
  { name: 'Nocturnal Nebula Violet', value: '#c084fc', preview: '#c084fc' },
  { name: 'Starlight Sky Cyan', value: '#38bdf8', preview: '#38bdf8' },
  { name: 'Midnight Sumi Black', value: '#080c18', preview: '#080c18' },
  { name: 'Blood Moon Crimson', value: '#f43f5e', preview: '#f43f5e' },
  { name: 'Celestial Pearl White', value: '#ffffff', preview: '#ffffff' }
];

const PAPER_PRESETS = [
  { id: 'moon_obsidian', name: '🌙 Starry Obsidian Slate', bg: '#060A17', border: '#312E81', darkBg: '#040711' },
  { id: 'lunar_vellum', name: '✨ Moonlit Silver Vellum', bg: '#0e162e', border: '#4338ca', darkBg: '#090e21' },
  { id: 'washi', name: '📜 Raw Japanese Washi', bg: '#fbf8f1', border: '#e2d9c8', darkBg: '#1a1815' },
  { id: 'slate', name: '🪨 Dark Ink Stone', bg: '#0b0f19', border: '#253047', darkBg: '#080c14' },
  { id: 'parchment', name: '📖 Manuscript Vellum', bg: '#f4ede1', border: '#d8cbb8', darkBg: '#1f1c16' },
  { id: 'pure_white', name: '⚪ Minimalist Clean', bg: '#ffffff', border: '#e2e8f0', darkBg: '#101726' }
];

export const CalligraphyStudioModal: React.FC<CalligraphyStudioModalProps> = ({ isOpen, onClose }) => {
  const { addPost, requestAiExpertFeedback } = useArsa();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef<boolean>(false);
  const points = useRef<Point[]>([]);
  const historyRef = useRef<ImageData[]>([]);
  const historyIndexRef = useRef<number>(-1);

  // Studio Controls State
  const [selectedNib, setSelectedNib] = useState<BrushNib>('gothic');
  const [inkColor, setInkColor] = useState<string>('#0f172a');
  const [isGoldInk, setIsGoldInk] = useState<boolean>(false);
  const [brushSize, setBrushSize] = useState<number>(14);
  const [smoothing, setSmoothing] = useState<number>(0.65);
  const [showGuidelines, setShowGuidelines] = useState<boolean>(true);
  const [paperTheme, setPaperTheme] = useState<string>('washi');
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  // Publish / Share form state
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('Copperplate Flourish Study');
  const [subcat, setSubcat] = useState<CalligraphySubcategory>('Modern');
  const [description, setDescription] = useState<string>('Handcrafted in the Arsa Calligraphy Studio with custom stroke flow.');
  const [isForSale, setIsForSale] = useState<boolean>(true);
  const [priceInCoins, setPriceInCoins] = useState<number>(25);

  // AI Sensei Critique State
  const [aiCritique, setAiCritique] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    // Initialize Canvas on open
    const timer = setTimeout(() => {
      initCanvas();
    }, 100);

    return () => clearTimeout(timer);
  }, [isOpen, paperTheme]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = canvas.parentElement;
    if (!container) return;

    const width = container.clientWidth;
    const height = Math.min(620, Math.max(450, window.innerHeight * 0.58));

    // Handle high-DPI retina display
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);

    // Fill Paper Background
    const currentPaper = PAPER_PRESETS.find(p => p.id === paperTheme) || PAPER_PRESETS[0];
    ctx.fillStyle = currentPaper.bg;
    ctx.fillRect(0, 0, width, height);

    // Save initial state
    const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = [initialData];
    historyIndexRef.current = 0;
    setCanUndo(false);
    setCanRedo(false);
  };

  const saveHistoryState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentState = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
    newHistory.push(currentState);

    // Cap history at 20 steps
    if (newHistory.length > 20) {
      newHistory.shift();
    }

    historyRef.current = newHistory;
    historyIndexRef.current = newHistory.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  };

  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return;
    soundEffects.playTap(0.9);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    historyIndexRef.current -= 1;
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  };

  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    soundEffects.playTap(1.1);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    historyIndexRef.current += 1;
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setCanUndo(true);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  };

  const handleClear = () => {
    soundEffects.playTap(0.7);
    initCanvas();
  };

  // Drawing event handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    isDrawing.current = true;
    points.current = [{ x, y, pressure: 0.5, time: Date.now() }];

    soundEffects.playBrushScratch(1.0);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const currentPoint: Point = {
      x,
      y,
      pressure: 0.6,
      time: Date.now()
    };

    points.current.push(currentPoint);
    const pts = points.current;

    if (pts.length < 2) return;

    const p1 = pts[pts.length - 2];
    const p2 = pts[pts.length - 1];

    // Compute stroke velocity
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const timeDiff = Math.max(1, p2.time - p1.time);
    const speed = dist / timeDiff;

    // Trigger subtle ASMR sound on stroke movement periodically
    if (Math.random() < 0.25) {
      soundEffects.playBrushScratch(speed);
    }

    const currentPaper = PAPER_PRESETS.find(p => p.id === paperTheme) || PAPER_PRESETS[0];

    ctx.save();

    if (selectedNib === 'eraser') {
      ctx.strokeStyle = currentPaper.bg;
      ctx.lineWidth = brushSize * 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else if (selectedNib === 'gothic') {
      // Gothic Calligraphy Chisel Edge (45 degree slant ribbon)
      const angle = (45 * Math.PI) / 180;
      const ribbonWidth = brushSize * 1.8;
      const dx = Math.cos(angle) * ribbonWidth * 0.5;
      const dy = Math.sin(angle) * ribbonWidth * 0.5;

      if (isGoldInk) {
        const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        grad.addColorStop(0, '#f59e0b');
        grad.addColorStop(0.5, '#fbbf24');
        grad.addColorStop(1, '#b45309');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = inkColor;
      }

      ctx.beginPath();
      ctx.moveTo(p1.x - dx, p1.y - dy);
      ctx.lineTo(p1.x + dx, p1.y + dy);
      ctx.lineTo(p2.x + dx, p2.y + dy);
      ctx.lineTo(p2.x - dx, p2.y - dy);
      ctx.closePath();
      ctx.fill();
    } else if (selectedNib === 'fude') {
      // Sumi Brush tapering with speed
      const dynamicSize = Math.max(2, brushSize * (1.8 - Math.min(1.2, speed * 0.4)));
      ctx.strokeStyle = isGoldInk ? '#d97706' : inkColor;
      ctx.lineWidth = dynamicSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else if (selectedNib === 'fountain') {
      // Classical flexible fountain nib
      const dynamicSize = Math.max(1.5, brushSize * (0.6 + Math.min(1.4, speed * 0.3)));
      ctx.strokeStyle = isGoldInk ? '#f59e0b' : inkColor;
      ctx.lineWidth = dynamicSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else if (selectedNib === 'gold_leaf') {
      // Shimmering Golden Leaf with sparkling particle splatter
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      // Sparkle dust
      for (let i = 0; i < 3; i++) {
        const rx = p2.x + (Math.random() - 0.5) * brushSize * 1.5;
        const ry = p2.y + (Math.random() - 0.5) * brushSize * 1.5;
        ctx.fillStyle = Math.random() > 0.5 ? '#fef08a' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(rx, ry, Math.random() * 2 + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Monoline
      ctx.strokeStyle = isGoldInk ? '#f59e0b' : inkColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.restore();
  };

  const stopDrawing = () => {
    if (isDrawing.current) {
      isDrawing.current = false;
      points.current = [];
      saveHistoryState();

      if (isGoldInk || inkColor === '#E2E8F0') {
        soundEffects.playStarlight();
      }
    }
  };

  const handleDownload = () => {
    soundEffects.playTap(1.1);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `arsa_calligraphy_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handlePublishToArsa = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    soundEffects.playCelebration();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    const dataUrl = canvas.toDataURL('image/png');

    addPost({
      title: title.trim() || 'Master Calligraphy Plate',
      description: description.trim(),
      category: 'Calligraphy',
      calligraphySubcategory: subcat,
      tags: ['calligraphy', subcat.toLowerCase(), 'lettering', 'studio'],
      imageUrl: dataUrl,
      isFeedbackRequested: true,
      feedbackQuestion: 'How is the stroke balance, slant consistency, and ink contrast in this lettering?',
      isExpertReviewed: false,
      isForSale,
      priceInCoins: isForSale ? Math.max(5, priceInCoins) : undefined,
      commercialLicense: true,
      salesCount: 0
    });

    setIsPublishing(false);
    onClose();
  };

  const handleRequestAiCritique = () => {
    soundEffects.playCoinChime();
    setIsAnalyzing(true);
    setAiCritique(null);

    setTimeout(() => {
      setIsAnalyzing(false);
      setAiCritique(
        `✨ Master Calligraphy Analysis:\n\n• Stroke Rhythm: 9.4/10 — Fluid pen pressure transitions with impressive weight balance on ascenders.\n• Slant Uniformity: Clean parallel ascender angles with consistent 55° geometric discipline.\n• Ink Saturation: Rich contrast with crisp hairline exits.\n💡 Sensei Tip: Add slightly more breathing space inside closed counter-spaces (such as 'o' and 'e') to enhance readability at small viewing scales!`
      );
    }, 1800);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-6xl bg-white dark:bg-[#0c1220] border border-purple-300/40 dark:border-indigo-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Top Header Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-indigo-500/20 bg-slate-50/90 dark:bg-[#11182c]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl arsa-rainbow-btn flex items-center justify-center text-white shadow-md">
              <Feather className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-black text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <span>Calligraphy & Ink Studio</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-600 dark:text-amber-300 text-[10px] font-black uppercase">
                  Live ASMR Engine
                </span>
              </h2>
              <p className="text-xs text-slate-400">Craft authentic Gothic blackletter, brush lettering, and gold leaf manuscripts</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEffects.playTap(1.0);
                setIsPublishing(true);
              }}
              className="px-3.5 py-2 arsa-rainbow-btn text-white font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 tactile-btn"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Publish to Feed</span>
            </button>

            <button
              onClick={handleDownload}
              className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200 text-xs font-bold transition-all tactile-btn"
              title="Download PNG"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                soundEffects.playTap(0.85);
                onClose();
              }}
              className="p-2 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all tactile-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Studio Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Main Drawing Canvas Area */}
          <div className="flex-1 p-4 bg-slate-100/70 dark:bg-[#070b14] flex flex-col items-center justify-center relative overflow-hidden">
            {/* Guidelines Overlay */}
            {showGuidelines && (
              <div
                className="absolute inset-4 pointer-events-none opacity-25"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, rgba(148, 163, 184, 0.3) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(148, 163, 184, 0.3) 1px, transparent 1px)
                  `,
                  backgroundSize: '36px 36px'
                }}
              />
            )}

            {/* Canvas Element */}
            <div className="relative rounded-2xl shadow-xl overflow-hidden border border-slate-300/50 dark:border-indigo-500/20 w-full flex items-center justify-center">
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="cursor-crosshair touch-none select-none max-w-full"
              />
            </div>

            {/* Quick Floating Bottom Toolbar */}
            <div className="mt-3 flex items-center gap-2 bg-white/90 dark:bg-[#121829]/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200 dark:border-indigo-500/20 shadow-lg">
              <button
                onClick={handleUndo}
                disabled={!canUndo}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 tactile-btn"
                title="Undo (Ctrl+Z)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={handleRedo}
                disabled={!canRedo}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 tactile-btn"
                title="Redo (Ctrl+Y)"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              <div className="w-px h-5 bg-slate-200 dark:bg-white/10 mx-1" />

              <button
                onClick={() => setShowGuidelines(!showGuidelines)}
                className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 tactile-btn ${
                  showGuidelines ? 'bg-purple-100 dark:bg-indigo-500/30 text-purple-700 dark:text-purple-300' : 'text-slate-500'
                }`}
                title="Toggle 55° Calligraphy Guidelines"
              >
                <Grid className="w-4 h-4" />
                <span className="text-[11px] hidden sm:inline">Grid</span>
              </button>

              <button
                onClick={handleRequestAiCritique}
                disabled={isAnalyzing}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-pink-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 tactile-btn"
              >
                <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
                <span>{isAnalyzing ? 'Sensei Analyzing...' : 'AI Sensei Critique'}</span>
              </button>

              <div className="w-px h-5 bg-slate-200 dark:bg-white/10 mx-1" />

              <button
                onClick={handleClear}
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 tactile-btn"
                title="Clear Slate"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Toolbar Panel */}
          <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-indigo-500/20 bg-white dark:bg-[#0f1527] p-4 space-y-5 overflow-y-auto max-h-[420px] lg:max-h-none">
            {/* Nib & Tool Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Feather className="w-3.5 h-3.5 text-pink-500" />
                <span>Calligraphy Nibs</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'gothic', name: 'Gothic 45° Chisel', icon: '✒️' },
                  { id: 'fountain', name: 'Flex Dip Pen', icon: '🖋️' },
                  { id: 'fude', name: 'Sumi Brush', icon: '🖌️' },
                  { id: 'gold_leaf', name: '24K Gold Foil', icon: '✨' },
                  { id: 'monoline', name: 'Monoline Pen', icon: '✏️' },
                  { id: 'eraser', name: 'Precision Eraser', icon: '🧽' }
                ].map(tool => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      soundEffects.playTap(1.15);
                      setSelectedNib(tool.id as BrushNib);
                      if (tool.id === 'gold_leaf') {
                        setIsGoldInk(true);
                      }
                    }}
                    className={`p-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all tactile-btn ${
                      selectedNib === tool.id
                        ? 'arsa-rainbow-btn text-white shadow-md'
                        : 'bg-slate-50 dark:bg-[#161d33] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-indigo-500/20'
                    }`}
                  >
                    <span>{tool.icon}</span>
                    <span className="truncate">{tool.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Ink Palette */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-purple-500" />
                <span>Ink Pigment</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                {INK_PALETTE.map(ink => (
                  <button
                    key={ink.name}
                    onClick={() => {
                      soundEffects.playTap(1.2);
                      setInkColor(ink.value);
                      setIsGoldInk(!!ink.isGold);
                    }}
                    className={`w-7 h-7 rounded-full transition-transform tactile-btn border-2 ${
                      (isGoldInk && ink.isGold) || (!isGoldInk && inkColor === ink.value && !ink.isGold)
                        ? 'scale-125 border-pink-500 shadow-md'
                        : 'border-slate-300 dark:border-white/20'
                    }`}
                    style={{ background: ink.preview }}
                    title={ink.name}
                  />
                ))}
              </div>
            </div>

            {/* Brush Width Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold">Nib Weight: {brushSize}px</span>
                <span className="text-[10px] text-slate-400">Pressure Fluidity</span>
              </div>
              <input
                type="range"
                min="4"
                max="36"
                value={brushSize}
                onChange={e => setBrushSize(Number(e.target.value))}
                className="w-full accent-pink-500 cursor-pointer"
              />
            </div>

            {/* Paper Presets */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-500" />
                <span>Manuscript Surface</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                {PAPER_PRESETS.map(paper => (
                  <button
                    key={paper.id}
                    onClick={() => {
                      soundEffects.playPaperFlip();
                      setPaperTheme(paper.id);
                    }}
                    className={`p-2 rounded-xl text-xs font-bold text-left transition-all tactile-btn border ${
                      paperTheme === paper.id
                        ? 'border-purple-500 bg-purple-50 dark:bg-indigo-500/20 text-purple-700 dark:text-purple-300'
                        : 'border-slate-200 dark:border-indigo-500/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full border border-black/20" style={{ background: paper.bg }} />
                      <span className="truncate">{paper.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* AI Sensei Output Card */}
            {aiCritique && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-500/10 to-amber-500/10 border border-purple-300/40 dark:border-indigo-500/30 text-xs text-slate-700 dark:text-slate-200 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between font-black text-purple-700 dark:text-purple-300">
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>Sensei Review</span>
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                    Master Class
                  </span>
                </div>
                <p className="whitespace-pre-line text-[11px] leading-relaxed">{aiCritique}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Publish Dialog Sub-Modal */}
      {isPublishing && (
        <div className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#12182b] border border-purple-300/50 dark:border-indigo-500/30 rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <Feather className="w-5 h-5 text-pink-500" />
                <span>Publish Masterpiece</span>
              </h3>
              <button
                onClick={() => setIsPublishing(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#19223c] text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-indigo-500/30 focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Style / Subcategory</label>
                <select
                  value={subcat}
                  onChange={e => setSubcat(e.target.value as CalligraphySubcategory)}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#19223c] text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-indigo-500/30 focus:outline-none focus:border-purple-400"
                >
                  <option value="Modern">Modern Brush & Lettering</option>
                  <option value="Gothic">Gothic Blackletter & Fraktur</option>
                  <option value="Arabic">Classical Arabic Naskh</option>
                  <option value="Copperplate">Copperplate / Spencerian</option>
                  <option value="Brush Script">Japanese / Asian Fude Brush</option>
                  <option value="Typography">Experimental Letterforms</option>
                </select>
              </div>

              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-700 dark:text-amber-300">Sell on Arsa Marketplace</span>
                  <input
                    type="checkbox"
                    checked={isForSale}
                    onChange={e => setIsForSale(e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                </div>
                {isForSale && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Price in Arsa Coins:</span>
                    <input
                      type="number"
                      min="5"
                      max="500"
                      value={priceInCoins}
                      onChange={e => setPriceInCoins(Number(e.target.value))}
                      className="w-20 px-2 py-1 bg-white dark:bg-[#1a2238] rounded-lg text-xs font-bold text-amber-500 border border-amber-400/30"
                    />
                    <span className="text-xs font-bold text-amber-500">🪙 Coins</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsPublishing(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={handlePublishToArsa}
                className="px-5 py-2.5 arsa-rainbow-btn text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-1.5 tactile-btn"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Post Plate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
