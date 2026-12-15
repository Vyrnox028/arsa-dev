import { MoonPhaseAesthetic, MoonPhaseFilter, Post } from '../types';

export interface MoonPhaseOptionMeta {
  id: MoonPhaseFilter;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const MOON_PHASE_OPTIONS: MoonPhaseOptionMeta[] = [
  {
    id: 'all',
    label: 'All Moon Phases',
    shortLabel: 'All Phases',
    subtitle: 'Browse every nocturnal aesthetic across Arsa'
  },
  {
    id: 'new',
    label: 'New Moon',
    shortLabel: 'New Moon',
    subtitle: 'Deep obsidian, quiet ink & minimalist shadows'
  },
  {
    id: 'crescent',
    label: 'Crescent',
    shortLabel: 'Crescent',
    subtitle: 'Silver curves, calligraphy & glowing starlight'
  },
  {
    id: 'full',
    label: 'Full Moon',
    shortLabel: 'Full Moon',
    subtitle: 'Radiant dreamscapes, sky horizons & luminous bloom'
  },
  {
    id: 'eclipse',
    label: 'Eclipse',
    shortLabel: 'Eclipse',
    subtitle: 'High-contrast rim light, kinetic sci-fi & gold silhouettes'
  }
];

const PHASE_KEYWORDS: Record<MoonPhaseAesthetic, string[]> = {
  new: [
    'new moon',
    'obsidian',
    'darkmode',
    'silent',
    'quietude',
    'graphite',
    'pencil',
    'monochrome',
    'noir',
    'minimal',
    'void',
    'shadow',
    'chalk'
  ],
  crescent: [
    'crescent',
    'calligraphy',
    'ink',
    'arabic',
    'naskh',
    'starlight',
    'moonlit',
    'moon',
    'silver',
    'gouache',
    'characterart',
    'crescent moon'
  ],
  full: [
    'full moon',
    'sunset',
    'sky',
    'clouds',
    'dreamscape',
    'dreams',
    'landscape',
    'fantasy',
    'kingdom',
    'valley',
    'horizon',
    'peace',
    'nature',
    'poetry'
  ],
  eclipse: [
    'eclipse',
    'kinetic',
    'futuristic',
    'scifi',
    'cyber',
    'neon',
    'animation',
    'loop',
    'transit',
    'high-contrast',
    'astronaut',
    'crystal',
    'corona'
  ]
};

const VALID_PHASES = new Set<MoonPhaseAesthetic>(['new', 'crescent', 'full', 'eclipse']);

export function getMoonPhaseMeta(phase: MoonPhaseFilter): MoonPhaseOptionMeta {
  return MOON_PHASE_OPTIONS.find((opt) => opt.id === phase) || MOON_PHASE_OPTIONS[0];
}

/**
 * Resolves a post's lunar aesthetic phase:
 * 1. Honors explicit `post.moonPhase` when present.
 * 2. Falls back deterministically to keyword/mood scoring across title, description, tags, and category.
 */
export function resolvePostMoonPhase(post: Post): MoonPhaseAesthetic {
  if (post.moonPhase && VALID_PHASES.has(post.moonPhase)) {
    return post.moonPhase;
  }

  const haystack = [
    post.title || '',
    post.description || '',
    post.category || '',
    post.calligraphySubcategory || '',
    ...(Array.isArray(post.tags) ? post.tags : [])
  ]
    .join(' ')
    .toLowerCase();

  let bestPhase: MoonPhaseAesthetic | null = null;
  let bestScore = 0;

  (Object.keys(PHASE_KEYWORDS) as MoonPhaseAesthetic[]).forEach((phase) => {
    let score = 0;
    for (const kw of PHASE_KEYWORDS[phase]) {
      if (haystack.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestPhase = phase;
    }
  });

  if (bestPhase) return bestPhase;

  const cat = (post.category || '').toLowerCase();
  if (cat.includes('animation') || cat.includes('3d') || cat.includes('graphic') || cat.includes('ui/ux')) {
    return 'eclipse';
  }
  if (cat.includes('calligraphy') || cat.includes('typography') || cat.includes('character')) {
    return 'crescent';
  }
  if (cat.includes('painting') || cat.includes('story') || cat.includes('illustration') || cat.includes('concept')) {
    return 'full';
  }
  return 'new';
}

export function matchesMoonPhase(post: Post, filter: MoonPhaseFilter): boolean {
  if (filter === 'all') return true;
  return resolvePostMoonPhase(post) === filter;
}

export function countPostsByMoonPhase(posts: Post[]): Record<MoonPhaseFilter, number> {
  const counts: Record<MoonPhaseFilter, number> = {
    all: posts.length,
    new: 0,
    crescent: 0,
    full: 0,
    eclipse: 0
  };

  for (const post of posts) {
    const phase = resolvePostMoonPhase(post);
    counts[phase] += 1;
  }

  return counts;
}
