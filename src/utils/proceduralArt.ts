export type ProceduralArtVariant =
  | 'lunar'
  | 'calligraphy'
  | 'architectural'
  | 'abstract'
  | 'cosmic'
  | 'botanical'
  | 'portrait'
  | 'banner';

interface LunarPalette {
  bgStart: string;
  bgEnd: string;
  orb: string;
  accent: string;
  secondary: string;
  highlight: string;
  ink: string;
}

const PALETTES: LunarPalette[] = [
  {
    bgStart: '#070b1e',
    bgEnd: '#151d47',
    orb: '#f7f3eb',
    accent: '#e2be68',
    secondary: '#7d8fe6',
    highlight: '#fff7e0',
    ink: '#070b1e'
  },
  {
    bgStart: '#0b1024',
    bgEnd: '#1b2654',
    orb: '#e8ecf5',
    accent: '#9fb4ff',
    secondary: '#f2d98d',
    highlight: '#ffffff',
    ink: '#05070f'
  },
  {
    bgStart: '#1a0a14',
    bgEnd: '#351427',
    orb: '#fdf2f5',
    accent: '#f4a3b8',
    secondary: '#f5cfa0',
    highlight: '#ffe8ef',
    ink: '#170810'
  },
  {
    bgStart: '#071611',
    bgEnd: '#123328',
    orb: '#eef6f1',
    accent: '#d8b765',
    secondary: '#6ee7b7',
    highlight: '#fcf6e3',
    ink: '#06130f'
  },
  {
    bgStart: '#120d26',
    bgEnd: '#261b4d',
    orb: '#f5f0ff',
    accent: '#f2c96d',
    secondary: '#c4b5fd',
    highlight: '#ffffff',
    ink: '#0b081a'
  },
  {
    bgStart: '#101426',
    bgEnd: '#25213d',
    orb: '#fae8c8',
    accent: '#e59866',
    secondary: '#9fb4ff',
    highlight: '#fff9eb',
    ink: '#0d1020'
  }
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateProceduralArtworkSvg(
  seed: string,
  variant: ProceduralArtVariant = 'lunar',
  title?: string
): string {
  const h = hashString(`${seed}:${variant}`);
  const palette = PALETTES[h % PALETTES.length];
  const isBanner = variant === 'banner';
  const w = isBanner ? 1200 : 800;
  const height = isBanner ? 400 : 600;
  const cx = Math.round(w * (0.34 + ((h >> 3) % 32) / 100));
  const cy = Math.round(height * (0.32 + ((h >> 6) % 28) / 100));
  const moonR = isBanner ? 84 : 112 + (h % 36);
  const phaseOffset = ((h >> 9) % 4); // 0 full, 1 crescent, 2 eclipse, 3 gibbous
  const angle = ((h >> 12) % 36) * 5;

  const stars = Array.from({ length: 14 }, (_, idx) => {
    const sh = hashString(`${seed}-star-${idx}`);
    const sx = (sh % (w - 60)) + 30;
    const sy = ((sh >> 7) % (height - 60)) + 30;
    const sr = 1 + (sh % 3) * 0.7;
    const opacity = (0.35 + ((sh >> 4) % 55) / 100).toFixed(2);
    return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${idx % 3 === 0 ? palette.accent : palette.highlight}" opacity="${opacity}" />`;
  }).join('');

  const horizonY = Math.round(height * 0.68);
  const ridge1 = `M 0 ${horizonY} L ${Math.round(w * 0.25)} ${horizonY - 58} L ${Math.round(w * 0.52)} ${horizonY - 12} L ${Math.round(w * 0.78)} ${horizonY - 76} L ${w} ${horizonY - 22} L ${w} ${height} L 0 ${height} Z`;
  const ridge2 = `M 0 ${horizonY + 34} L ${Math.round(w * 0.34)} ${horizonY - 18} L ${Math.round(w * 0.65)} ${horizonY + 18} L ${w} ${horizonY - 32} L ${w} ${height} L 0 ${height} Z`;

  let moonLayer = '';
  if (phaseOffset === 1) {
    // Crescent moon via mask
    moonLayer = `
      <defs>
        <mask id="crescent-${h}">
          <rect width="${w}" height="${height}" fill="white"/>
          <circle cx="${cx + Math.round(moonR * 0.38)}" cy="${cy - Math.round(moonR * 0.14)}" r="${Math.round(moonR * 0.86)}" fill="black"/>
        </mask>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="${moonR}" fill="${palette.orb}" mask="url(#crescent-${h})" opacity="0.95"/>
    `;
  } else if (phaseOffset === 2) {
    // Eclipse corona
    moonLayer = `
      <circle cx="${cx}" cy="${cy}" r="${moonR + 14}" fill="none" stroke="${palette.accent}" stroke-width="2.5" opacity="0.8"/>
      <circle cx="${cx}" cy="${cy}" r="${moonR + 4}" fill="${palette.accent}" opacity="0.28"/>
      <circle cx="${cx}" cy="${cy}" r="${moonR}" fill="${palette.bgStart}" stroke="${palette.orb}" stroke-width="2"/>
    `;
  } else {
    // Full / luminous orb with inner geometric arc
    moonLayer = `
      <circle cx="${cx}" cy="${cy}" r="${moonR}" fill="${palette.orb}" opacity="0.93"/>
      <path d="M ${cx - moonR * 0.6} ${cy} A ${moonR * 0.6} ${moonR * 0.6} 0 0 1 ${cx + moonR * 0.6} ${cy}" fill="none" stroke="${palette.accent}" stroke-width="1.5" opacity="0.55"/>
    `;
  }

  let motifLayer = '';
  if (variant === 'calligraphy') {
    motifLayer = `
      <path d="M ${Math.round(w * 0.18)} ${Math.round(height * 0.62)} C ${Math.round(w * 0.35)} ${Math.round(height * 0.25)}, ${Math.round(w * 0.62)} ${Math.round(height * 0.78)}, ${Math.round(w * 0.84)} ${Math.round(height * 0.34)}" fill="none" stroke="${palette.accent}" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
      <path d="M ${Math.round(w * 0.24)} ${Math.round(height * 0.72)} Q ${Math.round(w * 0.5)} ${Math.round(height * 0.42)} ${Math.round(w * 0.76)} ${Math.round(height * 0.56)}" fill="none" stroke="${palette.highlight}" stroke-width="2.5" stroke-dasharray="10 8" opacity="0.72"/>
      <polygon points="${cx - 18},${cy - moonR - 36} ${cx},${cy - moonR - 54} ${cx + 18},${cy - moonR - 36}" fill="${palette.accent}" opacity="0.88"/>
    `;
  } else if (variant === 'architectural') {
    motifLayer = `
      <rect x="${Math.round(w * 0.22)}" y="${Math.round(height * 0.42)}" width="${Math.round(w * 0.56)}" height="${Math.round(height * 0.38)}" fill="none" stroke="${palette.accent}" stroke-width="1.5" opacity="0.65"/>
      <path d="M ${Math.round(w * 0.38)} ${height} L ${Math.round(w * 0.38)} ${Math.round(height * 0.52)} A ${Math.round(w * 0.12)} ${Math.round(w * 0.12)} 0 0 1 ${Math.round(w * 0.62)} ${Math.round(height * 0.52)} L ${Math.round(w * 0.62)} ${height}" fill="${palette.bgStart}" fill-opacity="0.55" stroke="${palette.accent}" stroke-width="2"/>
      <line x1="${Math.round(w * 0.5)}" y1="40" x2="${Math.round(w * 0.5)}" y2="${height - 40}" stroke="${palette.secondary}" stroke-width="1" stroke-dasharray="4 6" opacity="0.45"/>
    `;
  } else if (variant === 'portrait') {
    motifLayer = `
      <ellipse cx="${Math.round(w * 0.5)}" cy="${Math.round(height * 0.48)}" rx="${Math.round(moonR * 0.92)}" ry="${Math.round(moonR * 1.25)}" fill="none" stroke="${palette.accent}" stroke-width="2" opacity="0.75"/>
      <path d="M ${Math.round(w * 0.32)} ${height} Q ${Math.round(w * 0.5)} ${Math.round(height * 0.6)} ${Math.round(w * 0.68)} ${height}" fill="${palette.bgStart}" fill-opacity="0.75" stroke="${palette.orb}" stroke-width="1.5"/>
      <circle cx="${Math.round(w * 0.5)}" cy="${Math.round(height * 0.42)}" r="${Math.round(moonR * 0.46)}" fill="${palette.secondary}" opacity="0.28" stroke="${palette.highlight}" stroke-width="1.5"/>
    `;
  } else {
    // Lunar & sacred geometry planes
    motifLayer = `
      <path d="${ridge1}" fill="${palette.bgStart}" opacity="0.55"/>
      <path d="${ridge2}" fill="${palette.bgEnd}" opacity="0.72"/>
      <polygon points="${Math.round(w * 0.5)},${Math.round(height * 0.16)} ${Math.round(w * 0.72)},${Math.round(height * 0.64)} ${Math.round(w * 0.28)},${Math.round(height * 0.64)}" fill="none" stroke="${palette.accent}" stroke-width="1.5" opacity="0.55"/>
    `;
  }

  const labelMarkup = title
    ? `<text x="40" y="${height - 32}" font-family="Cormorant Garamond, Georgia, serif" font-size="22" font-weight="600" letter-spacing="1.4" fill="${palette.highlight}" opacity="0.78">${escapeXml(title.slice(0, 38))}</text>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" width="${w}" height="${height}" role="img" aria-label="${escapeXml(title || 'Arsa Lunar Geometric Artwork')}">
    <defs>
      <linearGradient id="sky-${h}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.bgStart}"/>
        <stop offset="100%" stop-color="${palette.bgEnd}"/>
      </linearGradient>
      <radialGradient id="halo-${h}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="${palette.secondary}" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="${palette.bgStart}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${height}" fill="url(#sky-${h})"/>
    ${stars}
    <circle cx="${cx}" cy="${cy}" r="${moonR * 2.1}" fill="url(#halo-${h})"/>
    <g transform="rotate(${angle} ${cx} ${cy})">
      <ellipse cx="${cx}" cy="${cy}" rx="${moonR * 1.55}" ry="${moonR * 0.52}" fill="none" stroke="${palette.accent}" stroke-width="1.4" opacity="0.55"/>
      <circle cx="${cx}" cy="${cy}" r="${moonR * 1.32}" fill="none" stroke="${palette.secondary}" stroke-width="1" stroke-dasharray="6 8" opacity="0.45"/>
    </g>
    ${moonLayer}
    ${motifLayer}
    <rect x="18" y="18" width="${w - 36}" height="${height - 36}" fill="none" stroke="${palette.accent}" stroke-width="1" opacity="0.24"/>
    ${labelMarkup}
  </svg>`;

  return toSvgDataUri(svg);
}

export function generateProceduralAvatarSvg(seed: string, displayName?: string): string {
  const h = hashString(`avatar:${seed}`);
  const palette = PALETTES[h % PALETTES.length];
  const rawName = (displayName || seed || 'A').trim();
  const initials = rawName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AR';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="${escapeXml(rawName)}">
    <defs>
      <linearGradient id="av-${h}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.bgStart}"/>
        <stop offset="100%" stop-color="${palette.bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="160" height="160" rx="80" fill="url(#av-${h})"/>
    <circle cx="80" cy="80" r="64" fill="none" stroke="${palette.accent}" stroke-width="1.8" opacity="0.55"/>
    <circle cx="80" cy="48" r="22" fill="${palette.accent}" opacity="0.22"/>
    <path d="M 48 118 A 38 38 0 0 1 112 118" fill="none" stroke="${palette.secondary}" stroke-width="1.5" opacity="0.5"/>
    <text x="80" y="92" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="44" font-weight="700" fill="${palette.highlight}">${escapeXml(initials)}</text>
  </svg>`;

  return toSvgDataUri(svg);
}

export function generateProceduralBookCoverSvg(seed: string, title: string, category?: string): string {
  const h = hashString(`book:${seed}`);
  const palette = PALETTES[h % PALETTES.length];
  const safeTitle = escapeXml(title.slice(0, 28));
  const safeCategory = escapeXml((category || 'ARSA MONOGRAPH').toUpperCase());

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800" role="img" aria-label="${safeTitle}">
    <defs>
      <linearGradient id="bk-${h}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.bgStart}"/>
        <stop offset="100%" stop-color="${palette.bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bk-${h})"/>
    <rect x="34" y="34" width="532" height="732" fill="none" stroke="${palette.accent}" stroke-width="1.5" opacity="0.45"/>
    <circle cx="300" cy="310" r="118" fill="none" stroke="${palette.accent}" stroke-width="2" opacity="0.72"/>
    <circle cx="300" cy="310" r="88" fill="${palette.orb}" opacity="0.92"/>
    <circle cx="338" cy="292" r="78" fill="${palette.bgEnd}" opacity="0.92"/>
    <polygon points="274,162 287,138 300,154 313,138 326,162" fill="${palette.accent}"/>
    <text x="300" y="548" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" font-weight="600" letter-spacing="3" fill="${palette.accent}">${safeCategory}</text>
    <text x="300" y="608" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="38" font-weight="700" fill="${palette.highlight}">${safeTitle}</text>
    <line x1="210" y1="642" x2="390" y2="642" stroke="${palette.accent}" stroke-width="1.5" opacity="0.55"/>
  </svg>`;

  return toSvgDataUri(svg);
}
