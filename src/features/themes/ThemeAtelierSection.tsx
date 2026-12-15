import React, { useMemo, useState } from 'react';
import { useArsa } from '../../context/ArsaContext';
import { FONT_PAIRS, getContrastRatio, pickAccessibleContrastText } from '../../config/themes';
import { CornerStyle, FontPairId } from '../../types';
import { soundEffects } from '../../utils/audioEffects';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { CheckCircle2, MonitorSmartphone, Palette, Plus, Trash2 } from 'lucide-react';

const ACCENT_SWATCHES = [
  { hex: '#e2be68', label: 'Antique Gold' },
  { hex: '#9fb4ff', label: 'Moonlight Silver' },
  { hex: '#3144a5', label: 'Royal Cobalt' },
  { hex: '#f4a3b8', label: 'Atelier Rose' },
  { hex: '#d8b765', label: 'Botanical Brass' },
  { hex: '#ffd60a', label: 'Solar Amber' },
  { hex: '#34d399', label: 'Emerald Leaf' },
  { hex: '#fb7185', label: 'Crimson Ink' }
];

export const ThemeAtelierSection: React.FC = () => {
  const {
    builtInThemes,
    customThemes,
    activeTheme,
    setThemeId,
    saveCustomTheme,
    deleteCustomTheme,
    adaptivePrefs,
    updateAdaptivePrefs
  } = useArsa();

  const [customName, setCustomName] = useState('Royal Saffron');
  const [customBase, setCustomBase] = useState<'dark' | 'light'>('dark');
  const [customAccent, setCustomAccent] = useState('#e2be68');
  const [customFontPair, setCustomFontPair] = useState<FontPairId>('royal-classic');
  const [customCorner, setCustomCorner] = useState<CornerStyle>('soft');

  const previewSurface = customBase === 'dark' ? '#0f1538' : '#ffffff';
  const contrastAgainstSurface = useMemo(
    () => getContrastRatio(customAccent, previewSurface),
    [customAccent, previewSurface]
  );
  const contrastAgainstInk = useMemo(
    () => getContrastRatio(customAccent, pickAccessibleContrastText(customAccent)),
    [customAccent]
  );

  const handleCreateCustomTheme = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playTap(1.1);
    saveCustomTheme({
      name: customName.trim() || 'Custom Gallery Theme',
      baseMode: customBase,
      accentColor: customAccent,
      fontPairId: customFontPair,
      cornerStyle: customCorner
    });
  };

  return (
    <div className="space-y-6">
      {/* 6 Built-in Themes + Match My Device */}
      <div className="arsa-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Gallery Themes
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Instant CSS-variable themes tuned for WCAG AA readability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEffects.playTap(1.0);
              updateAdaptivePrefs({ matchDeviceTheme: !adaptivePrefs.matchDeviceTheme });
            }}
            className={`px-3.5 py-2 rounded-[var(--radius-control)] text-xs font-semibold border flex items-center gap-2 cursor-pointer transition-colors ${
              adaptivePrefs.matchDeviceTheme
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                : 'bg-[var(--surface-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-hover)]'
            }`}
          >
            <MonitorSmartphone className="w-3.5 h-3.5" />
            <span>Match my device · {adaptivePrefs.matchDeviceTheme ? 'On' : 'Off'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {builtInThemes.map((th) => {
            const selected = !adaptivePrefs.matchDeviceTheme && activeTheme.id === th.id;
            return (
              <button
                type="button"
                key={th.id}
                onClick={() => {
                  soundEffects.playTap(1.1);
                  setThemeId(th.id);
                }}
                className={`p-3.5 rounded-[var(--radius-control)] border text-left transition-all cursor-pointer ${
                  selected
                    ? 'ring-2 ring-[var(--accent-primary)] border-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-hover)]'
                }`}
                style={{ backgroundColor: th.tokens.surfaceCard, color: th.tokens.textPrimary }}
              >
                {/* Live Miniature Preview Bar */}
                <div
                  className="h-11 rounded-md mb-2.5 px-3 flex items-center justify-between border"
                  style={{
                    backgroundColor: th.tokens.bgCanvas,
                    borderColor: th.tokens.borderSubtle,
                    borderRadius: th.tokens.radiusControl
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: th.tokens.accentPrimary }} />
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: th.tokens.goldAccent }} />
                    <span
                      className="text-xs font-bold truncate"
                      style={{ fontFamily: th.tokens.fontDisplay, color: th.tokens.textPrimary }}
                    >
                      Aa · Gallery Preview
                    </span>
                  </div>
                  {selected && (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: th.tokens.accentPrimary }} />
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{th.name}</span>
                  <span className="text-[10px] font-mono opacity-75">
                    {th.isDark ? 'Dark' : 'Light'} · {th.cornerStyle}
                  </span>
                </div>
                <div className="text-[11px] opacity-80 mt-0.5 line-clamp-1">{th.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved Custom Themes */}
      {customThemes.length > 0 && (
        <div className="arsa-card p-6 space-y-3">
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Your Custom Themes
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customThemes.map((ct) => {
              const active = activeTheme.id === ct.id && !adaptivePrefs.matchDeviceTheme;
              return (
                <div
                  key={ct.id}
                  className={`p-3 rounded-[var(--radius-control)] border flex items-center justify-between gap-2 ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/12'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playTap(1.05);
                      setThemeId(ct.id);
                    }}
                    className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: ct.tokens.accentPrimary }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] truncate">{ct.name}</div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate">{ct.description}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete custom theme ${ct.name}`}
                    onClick={() => deleteCustomTheme(ct.id)}
                    className="p-1.5 text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Theme Builder */}
      <form onSubmit={handleCreateCustomTheme} className="arsa-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Custom Theme Builder</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Choose an accent color, font pair, and corner geometry.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Surface contrast {contrastAgainstSurface.toFixed(1)}:1 · Ink {contrastAgainstInk.toFixed(1)}:1
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Theme Name"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="e.g. Velvet Amber"
          />
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Canvas Mode</label>
            <div className="grid grid-cols-2 gap-2">
              {(['dark', 'light'] as const).map((mode) => (
                <button
                  type="button"
                  key={mode}
                  onClick={() => setCustomBase(mode)}
                  className={`py-2 rounded-[var(--radius-control)] text-xs font-bold border capitalize cursor-pointer ${
                    customBase === mode
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-[var(--text-primary)]">Accent Color</label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="color"
              aria-label="Custom accent color picker"
              value={customAccent}
              onChange={(e) => setCustomAccent(e.target.value)}
              className="w-10 h-9 rounded cursor-pointer border border-[var(--border-subtle)] bg-transparent"
            />
            {ACCENT_SWATCHES.map((swatch) => (
              <button
                type="button"
                key={swatch.hex}
                onClick={() => setCustomAccent(swatch.hex)}
                title={swatch.label}
                aria-label={`Select color ${swatch.label}`}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                  customAccent.toLowerCase() === swatch.hex.toLowerCase()
                    ? 'border-[var(--text-primary)] scale-110'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Font Pair</label>
            <select
              value={customFontPair}
              onChange={(e) => setCustomFontPair(e.target.value as FontPairId)}
              className="w-full arsa-input px-3 py-2 text-xs"
            >
              {(Object.keys(FONT_PAIRS) as FontPairId[]).map((id) => (
                <option key={id} value={id}>
                  {FONT_PAIRS[id].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--text-primary)]">Corner Style</label>
            <div className="grid grid-cols-3 gap-2">
              {(['sharp', 'soft', 'round'] as CornerStyle[]).map((style) => (
                <button
                  type="button"
                  key={style}
                  onClick={() => setCustomCorner(style)}
                  className={`py-2 rounded-[var(--radius-control)] text-xs font-bold border capitalize cursor-pointer ${
                    customCorner === style
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-transparent'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button type="submit" leftIcon={<Plus className="w-4 h-4" />}>
            Save & Apply Theme
          </Button>
        </div>
      </form>
    </div>
  );
};
