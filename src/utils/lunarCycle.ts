/**
 * Lunar Cycle Calculator & Celestial Ephemeris
 * Calculates accurate moon phase, illumination percentage, and artistic nocturnal prompt
 */

export interface LunarInfo {
  phaseName: string;
  emoji: string;
  illumination: number; // 0 - 100%
  ageInDays: number;
  stage: 'new' | 'waxing' | 'full' | 'waning';
  nocturnalQuote: string;
  artPrompt: string;
  astronomyMood: string;
}

export function getCurrentMoonPhase(date: Date = new Date()): LunarInfo {
  // Known new moon reference epoch: Jan 11, 2024 11:57 UTC
  const epoch = new Date('2024-01-11T11:57:00Z').getTime();
  const now = date.getTime();
  const synodicMonth = 29.53058867 * 24 * 60 * 60 * 1000; // ms

  const diff = (now - epoch) % synodicMonth;
  const phaseRatio = (diff < 0 ? diff + synodicMonth : diff) / synodicMonth; // 0 to 1
  const ageInDays = phaseRatio * 29.53058867;

  // Illumination calculation: 0% at new moon (0 or 1), 100% at full moon (0.5)
  const illumination = Math.round(0.5 * (1 - Math.cos(2 * Math.PI * phaseRatio)) * 100);

  let phaseName = 'Full Moon';
  let emoji = '🌕';
  let stage: 'new' | 'waxing' | 'full' | 'waning' = 'full';
  let nocturnalQuote = 'Under the silver moon, the ink flows without hesitation.';
  let artPrompt = 'Silver flourishes, midnight horizons, and moonlit reflection.';
  let astronomyMood = 'High Creative Tide';

  if (phaseRatio < 0.03 || phaseRatio > 0.97) {
    phaseName = 'New Moon (Dark Moon)';
    emoji = '🌑';
    stage = 'new';
    nocturnalQuote = 'In total darkness, the first spark of imagination shines brightest.';
    artPrompt = 'Obsidian ink contrasts, negative space silhouettes, starlight points.';
    astronomyMood = 'Deep Conceptual Focus';
  } else if (phaseRatio < 0.22) {
    phaseName = 'Waxing Crescent';
    emoji = '🌒';
    stage = 'waxing';
    nocturnalQuote = 'A slender sliver of light awakens new drafts and gentle curves.';
    artPrompt = 'Delicate hairline strokes, crescent flourishes, twilight gradients.';
    astronomyMood = 'Emerging Inspiration';
  } else if (phaseRatio < 0.28) {
    phaseName = 'First Quarter';
    emoji = '🌓';
    stage = 'waxing';
    nocturnalQuote = 'Balanced light and shadow guide the geometric symmetry of your art.';
    artPrompt = 'Half-light illumination, bold chisel angles, architectural forms.';
    astronomyMood = 'Action & Crafting Energy';
  } else if (phaseRatio < 0.47) {
    phaseName = 'Waxing Gibbous';
    emoji = '🌔';
    stage = 'waxing';
    nocturnalQuote = 'Nearing maximum luminescence — refine every contour to perfection.';
    artPrompt = 'Luminous gradients, gold foil accents, full majuscules.';
    astronomyMood = 'Peak Creative Momentum';
  } else if (phaseRatio < 0.53) {
    phaseName = 'Full Moon';
    emoji = '🌕';
    stage = 'full';
    nocturnalQuote = 'The studio is bathed in pure moonbeams. Let your masterwork ignite.';
    artPrompt = 'Full spectrum luminosity, iridescent silver pigments, transcendent art.';
    astronomyMood = 'Maximum Artistic Radiance';
  } else if (phaseRatio < 0.72) {
    phaseName = 'Waning Gibbous (Disseminating)';
    emoji = '🌖';
    stage = 'waning';
    nocturnalQuote = 'Share your wisdom, critique fellow artists, and distribute your gifts.';
    artPrompt = 'Master critiques, intricate textures, vintage parchment tones.';
    astronomyMood = 'Community & Reflection';
  } else if (phaseRatio < 0.78) {
    phaseName = 'Third Quarter';
    emoji = '🌗';
    stage = 'waning';
    nocturnalQuote = 'Distill your piece to its purest essence, stripping away excess.';
    artPrompt = 'Minimalist linework, monochrome sumi ink, elegant kerning.';
    astronomyMood = 'Refinement & Editing';
  } else {
    phaseName = 'Waning Crescent';
    emoji = '🌘';
    stage = 'waning';
    nocturnalQuote = 'Rest your wrist, reflect on your collection, and prepare the next cycle.';
    artPrompt = 'Subtle shadow work, ambient glow studies, dreamscapes.';
    astronomyMood = 'Quiet Contemplation';
  }

  return {
    phaseName,
    emoji,
    illumination,
    ageInDays: Math.round(ageInDays * 10) / 10,
    stage,
    nocturnalQuote,
    artPrompt,
    astronomyMood
  };
}
