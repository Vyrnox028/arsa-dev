import {
  BuiltInThemeId,
  CornerStyle,
  CustomThemeInput,
  DensityMode,
  FontPairId,
  TextScale,
  ThemeDefinition,
  ThemeTokens
} from '../types';

export const FONT_PAIRS: Record<FontPairId, { label: string; display: string; body: string; sample: string }> = {
  'royal-classic': {
    label: 'Cormorant Garamond + Inter',
    display: "'Cormorant Garamond', Georgia, serif",
    body: "'Inter', system-ui, -apple-system, sans-serif",
    sample: 'Moonlit gallery editorial serif paired with crisp Inter UI'
  },
  'lunar-editorial': {
    label: 'Cormorant Garamond + Plus Jakarta Sans',
    display: "'Cormorant Garamond', Georgia, serif",
    body: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    sample: 'Editorial gallery serif with clean body clarity'
  },
  'modern-studio': {
    label: 'Outfit + DM Sans',
    display: "'Outfit', system-ui, sans-serif",
    body: "'DM Sans', system-ui, -apple-system, sans-serif",
    sample: 'Crisp geometric studio sans for modern interfaces'
  },
  'classic-atelier': {
    label: 'Playfair Display + Manrope',
    display: "'Playfair Display', Georgia, serif",
    body: "'Manrope', system-ui, -apple-system, sans-serif",
    sample: 'Fine-art exhibition serif paired with humanist UI'
  }
};

export const CORNER_TOKENS: Record<CornerStyle, { label: string; card: string; control: string }> = {
  sharp: { label: 'Sharp', card: '0.375rem', control: '0.25rem' },
  soft: { label: 'Soft', card: '1.125rem', control: '0.75rem' },
  round: { label: 'Round', card: '1.75rem', control: '9999px' }
};

export function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickAccessibleContrastText(bgHex: string): string {
  const darkInk = '#05070f';
  const lightInk = '#ffffff';
  return getContrastRatio(bgHex, darkInk) >= getContrastRatio(bgHex, lightInk)
    ? darkInk
    : lightInk;
}

export function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = parseHexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const BUILT_IN_THEMES: Record<BuiltInThemeId, ThemeDefinition> = {
  moonlight: {
    id: 'moonlight',
    name: 'Moonlight',
    description: 'Silver and cool slate under a quiet lunar sky',
    isDark: true,
    accentHex: '#9fb4ff',
    fontPairId: 'lunar-editorial',
    cornerStyle: 'soft',
    tokens: {
      bgCanvas: '#05070f',
      bgDeep: '#0b1020',
      bgElevated: '#0f162c',
      surfaceCard: '#0c1224',
      surfaceSubtle: '#131c36',
      textPrimary: '#e8ecf5',
      textSecondary: '#b4bfd8',
      textMuted: '#8b99bd',
      borderSubtle: 'rgba(232, 236, 245, 0.16)',
      borderHover: 'rgba(159, 180, 255, 0.42)',
      accentPrimary: '#9fb4ff',
      accentContrast: '#05070f',
      goldAccent: '#f2d98d',
      success: '#5eead4',
      warning: '#fcd34d',
      danger: '#fda4af',
      fontDisplay: FONT_PAIRS['lunar-editorial'].display,
      fontBody: FONT_PAIRS['lunar-editorial'].body,
      radiusCard: CORNER_TOKENS.soft.card,
      radiusControl: CORNER_TOKENS.soft.control,
      shadowCard: '0 18px 44px -14px rgba(2, 4, 10, 0.82)'
    }
  },
  'royal-night': {
    id: 'royal-night',
    name: 'Royal Night',
    description: 'Moonlit royal indigo paired with antique gold and warm ivory',
    isDark: true,
    accentHex: '#e2be68',
    fontPairId: 'royal-classic',
    cornerStyle: 'soft',
    tokens: {
      bgCanvas: '#070b1e',
      bgDeep: '#0d1333',
      bgElevated: '#121942',
      surfaceCard: '#0f1538',
      surfaceSubtle: '#182052',
      textPrimary: '#f7f3eb',
      textSecondary: '#d8d2c7',
      textMuted: '#a6a3bf',
      borderSubtle: 'rgba(226, 190, 104, 0.24)',
      borderHover: 'rgba(226, 190, 104, 0.56)',
      accentPrimary: '#e2be68',
      accentContrast: '#070b1e',
      goldAccent: '#f2d98d',
      success: '#6ee7b7',
      warning: '#fde047',
      danger: '#fda4af',
      fontDisplay: FONT_PAIRS['royal-classic'].display,
      fontBody: FONT_PAIRS['royal-classic'].body,
      radiusCard: CORNER_TOKENS.soft.card,
      radiusControl: CORNER_TOKENS.soft.control,
      shadowCard: '0 20px 46px -14px rgba(4, 6, 18, 0.88)'
    }
  },
  'ivory-gallery': {
    id: 'ivory-gallery',
    name: 'Ivory Gallery',
    description: 'Warm museum-white canvas with crisp archival charcoal ink',
    isDark: false,
    accentHex: '#3144a5',
    fontPairId: 'lunar-editorial',
    cornerStyle: 'soft',
    tokens: {
      bgCanvas: '#f8f5ef',
      bgDeep: '#efe9de',
      bgElevated: '#ffffff',
      surfaceCard: '#ffffff',
      surfaceSubtle: '#f1ece2',
      textPrimary: '#191c24',
      textSecondary: '#414859',
      textMuted: '#5b6375',
      borderSubtle: 'rgba(25, 28, 36, 0.14)',
      borderHover: 'rgba(49, 68, 165, 0.42)',
      accentPrimary: '#3144a5',
      accentContrast: '#ffffff',
      goldAccent: '#8a6116',
      success: '#0f766e',
      warning: '#a16207',
      danger: '#be123c',
      fontDisplay: FONT_PAIRS['lunar-editorial'].display,
      fontBody: FONT_PAIRS['lunar-editorial'].body,
      radiusCard: CORNER_TOKENS.soft.card,
      radiusControl: CORNER_TOKENS.soft.control,
      shadowCard: '0 12px 32px -12px rgba(25, 28, 36, 0.12)'
    }
  },
  'rose-atelier': {
    id: 'rose-atelier',
    name: 'Rose Atelier',
    description: 'Velvet burgundy studio lit by warm rose blush accents',
    isDark: true,
    accentHex: '#f4a3b8',
    fontPairId: 'classic-atelier',
    cornerStyle: 'round',
    tokens: {
      bgCanvas: '#170810',
      bgDeep: '#240c18',
      bgElevated: '#2d101f',
      surfaceCard: '#260d1a',
      surfaceSubtle: '#351424',
      textPrimary: '#fdf2f5',
      textSecondary: '#e5c5cf',
      textMuted: '#c599a7',
      borderSubtle: 'rgba(244, 163, 184, 0.22)',
      borderHover: 'rgba(244, 163, 184, 0.48)',
      accentPrimary: '#f4a3b8',
      accentContrast: '#170810',
      goldAccent: '#f5cfa0',
      success: '#6ee7b7',
      warning: '#fcd34d',
      danger: '#fda4af',
      fontDisplay: FONT_PAIRS['classic-atelier'].display,
      fontBody: FONT_PAIRS['classic-atelier'].body,
      radiusCard: CORNER_TOKENS.round.card,
      radiusControl: CORNER_TOKENS.round.control,
      shadowCard: '0 18px 44px -14px rgba(14, 4, 9, 0.85)'
    }
  },
  'forest-studio': {
    id: 'forest-studio',
    name: 'Forest Studio',
    description: 'Deep botanical pine paired with burnished studio brass',
    isDark: true,
    accentHex: '#d8b765',
    fontPairId: 'modern-studio',
    cornerStyle: 'soft',
    tokens: {
      bgCanvas: '#06130f',
      bgDeep: '#0b2019',
      bgElevated: '#102920',
      surfaceCard: '#0d231b',
      surfaceSubtle: '#143328',
      textPrimary: '#eef6f1',
      textSecondary: '#bfd6ca',
      textMuted: '#8eb1a0',
      borderSubtle: 'rgba(216, 183, 101, 0.22)',
      borderHover: 'rgba(216, 183, 101, 0.48)',
      accentPrimary: '#d8b765',
      accentContrast: '#06130f',
      goldAccent: '#ebd18a',
      success: '#6ee7b7',
      warning: '#fcd34d',
      danger: '#fda4af',
      fontDisplay: FONT_PAIRS['modern-studio'].display,
      fontBody: FONT_PAIRS['modern-studio'].body,
      radiusCard: CORNER_TOKENS.soft.card,
      radiusControl: CORNER_TOKENS.soft.control,
      shadowCard: '0 18px 44px -14px rgba(3, 10, 7, 0.88)'
    }
  },
  'high-contrast': {
    id: 'high-contrast',
    name: 'High Contrast',
    description: 'Maximum legibility accessibility palette with sharp borders',
    isDark: true,
    accentHex: '#ffd60a',
    fontPairId: 'modern-studio',
    cornerStyle: 'sharp',
    tokens: {
      bgCanvas: '#000000',
      bgDeep: '#0a0a0a',
      bgElevated: '#121212',
      surfaceCard: '#0c0c0c',
      surfaceSubtle: '#1a1a1a',
      textPrimary: '#ffffff',
      textSecondary: '#e5e5e5',
      textMuted: '#cfcfcf',
      borderSubtle: 'rgba(255, 255, 255, 0.48)',
      borderHover: '#ffd60a',
      accentPrimary: '#ffd60a',
      accentContrast: '#000000',
      goldAccent: '#ffd60a',
      success: '#4ade80',
      warning: '#ffd60a',
      danger: '#ff6b81',
      fontDisplay: FONT_PAIRS['modern-studio'].display,
      fontBody: FONT_PAIRS['modern-studio'].body,
      radiusCard: CORNER_TOKENS.sharp.card,
      radiusControl: CORNER_TOKENS.sharp.control,
      shadowCard: '0 0 0 1px rgba(255, 255, 255, 0.35)'
    }
  }
};

export const BUILT_IN_THEME_LIST: ThemeDefinition[] = [
  BUILT_IN_THEMES['royal-night'],
  BUILT_IN_THEMES.moonlight,
  BUILT_IN_THEMES['ivory-gallery'],
  BUILT_IN_THEMES['rose-atelier'],
  BUILT_IN_THEMES['forest-studio'],
  BUILT_IN_THEMES['high-contrast']
];

export function buildCustomTheme(input: CustomThemeInput): ThemeDefinition {
  const isDark = input.baseMode === 'dark';
  const base = isDark ? BUILT_IN_THEMES.moonlight : BUILT_IN_THEMES['ivory-gallery'];
  const font = FONT_PAIRS[input.fontPairId] || FONT_PAIRS['lunar-editorial'];
  const corners = CORNER_TOKENS[input.cornerStyle] || CORNER_TOKENS.soft;

  // Ensure accessible accentPrimary relative to surfaceCard
  let accent = input.accentColor || base.tokens.accentPrimary;
  const surface = base.tokens.surfaceCard;
  if (getContrastRatio(accent, surface) < 3.2) {
    accent = isDark ? '#9fb4ff' : '#2f42a3';
  }
  const accentContrast = pickAccessibleContrastText(accent);

  const tokens: ThemeTokens = {
    ...base.tokens,
    accentPrimary: accent,
    accentContrast,
    borderHover: hexToRgba(accent, 0.48),
    fontDisplay: font.display,
    fontBody: font.body,
    radiusCard: corners.card,
    radiusControl: corners.control
  };

  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'custom';

  return {
    id: `custom-${slug}-${Date.now().toString(36)}`,
    name: input.name.trim() || 'Custom Studio Theme',
    description: `Custom ${input.baseMode} palette • ${input.cornerStyle} corners`,
    isDark,
    isCustom: true,
    accentHex: accent,
    fontPairId: input.fontPairId,
    cornerStyle: input.cornerStyle,
    tokens
  };
}

export function resolveThemeById(
  themeId: string | undefined,
  customThemes: ThemeDefinition[] = [],
  matchDevice = false,
  prefersDarkOS = true
): ThemeDefinition {
  if (matchDevice) {
    return prefersDarkOS ? BUILT_IN_THEMES['royal-night'] : BUILT_IN_THEMES['ivory-gallery'];
  }
  if (themeId && BUILT_IN_THEMES[themeId as BuiltInThemeId]) {
    return BUILT_IN_THEMES[themeId as BuiltInThemeId];
  }
  const foundCustom = customThemes.find((t) => t.id === themeId);
  if (foundCustom) return foundCustom;
  return BUILT_IN_THEMES['royal-night'];
}

export function applyThemeToDocument(
  theme: ThemeDefinition,
  options: {
    density: DensityMode;
    textScale: TextScale;
    reduceMotion: boolean;
  }
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const body = document.body;
  const t = theme.tokens;

  root.dataset.theme = theme.id;
  root.dataset.density = options.density;
  root.dataset.reduceMotion = options.reduceMotion ? 'true' : 'false';
  root.classList.toggle('dark', theme.isDark);
  root.style.colorScheme = theme.isDark ? 'dark' : 'light';
  body.classList.toggle('moon-mode', theme.isDark);

  const scaleVal = options.textScale === 'sm' ? '0.94' : options.textScale === 'lg' ? '1.08' : '1';
  const densityPad = options.density === 'compact' ? '0.85rem' : '1.25rem';
  const densityGap = options.density === 'compact' ? '0.75rem' : '1.25rem';

  root.style.setProperty('--bg-canvas', t.bgCanvas);
  root.style.setProperty('--bg-deep', t.bgDeep);
  root.style.setProperty('--bg-elevated', t.bgElevated);
  root.style.setProperty('--surface-card', t.surfaceCard);
  root.style.setProperty('--surface-subtle', t.surfaceSubtle);
  root.style.setProperty('--text-primary', t.textPrimary);
  root.style.setProperty('--text-secondary', t.textSecondary);
  root.style.setProperty('--text-muted', t.textMuted);
  root.style.setProperty('--border-subtle', t.borderSubtle);
  root.style.setProperty('--border-hover', t.borderHover);
  root.style.setProperty('--accent-primary', t.accentPrimary);
  root.style.setProperty('--accent-contrast', t.accentContrast);
  root.style.setProperty('--gold-accent', t.goldAccent);
  root.style.setProperty('--status-success', t.success);
  root.style.setProperty('--status-warning', t.warning);
  root.style.setProperty('--status-danger', t.danger);
  root.style.setProperty('--font-display', t.fontDisplay);
  root.style.setProperty('--font-body', t.fontBody);
  root.style.setProperty('--radius-card', t.radiusCard);
  root.style.setProperty('--radius-control', t.radiusControl);
  root.style.setProperty('--shadow-card', t.shadowCard);
  root.style.setProperty('--text-scale', scaleVal);
  root.style.setProperty('--density-pad', densityPad);
  root.style.setProperty('--density-gap', densityGap);

  // Synchronize legacy lunar CSS vars so existing views adapt automatically
  root.style.setProperty('--lunar-bg-void', t.bgCanvas);
  root.style.setProperty('--lunar-bg-deep', t.bgDeep);
  root.style.setProperty('--lunar-bg-elevated', t.bgElevated);
  root.style.setProperty('--lunar-glass-card', t.surfaceCard);
  root.style.setProperty('--lunar-text-primary', t.textPrimary);
  root.style.setProperty('--lunar-text-secondary', t.textSecondary);
  root.style.setProperty('--lunar-text-muted', t.textMuted);
  root.style.setProperty('--lunar-glow-blue', t.accentPrimary);
  root.style.setProperty('--lunar-silver-border', t.borderSubtle);
  root.style.setProperty('--lunar-silver-border-hover', t.borderHover);
  root.style.setProperty('--lunar-gold', t.goldAccent);
  root.style.setProperty('--card-surface', t.surfaceCard);
}
