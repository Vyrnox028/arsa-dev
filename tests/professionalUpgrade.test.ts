import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILT_IN_THEME_LIST,
  buildCustomTheme,
  getContrastRatio,
  resolveThemeById
} from '../src/config/themes.ts';
import { matchesSavedSearch } from '../src/utils/savedSearchMatcher.ts';
import { TRANSLATIONS } from '../src/utils/i18n.ts';
import { Post, SavedSearchRule } from '../src/types.ts';

test('All 6 built-in themes meet WCAG AA contrast (>= 4.5:1) for primary/secondary text and buttons', () => {
  assert.equal(BUILT_IN_THEME_LIST.length, 6);

  for (const theme of BUILT_IN_THEME_LIST) {
    const t = theme.tokens;
    const primaryOnCard = getContrastRatio(t.textPrimary, t.surfaceCard);
    const primaryOnCanvas = getContrastRatio(t.textPrimary, t.bgCanvas);
    const secondaryOnCard = getContrastRatio(t.textSecondary, t.surfaceCard);
    const buttonContrast = getContrastRatio(t.accentContrast, t.accentPrimary);

    assert.ok(
      primaryOnCard >= 4.5,
      `${theme.name} textPrimary/surfaceCard contrast too low: ${primaryOnCard.toFixed(2)}`
    );
    assert.ok(
      primaryOnCanvas >= 4.5,
      `${theme.name} textPrimary/bgCanvas contrast too low: ${primaryOnCanvas.toFixed(2)}`
    );
    assert.ok(
      secondaryOnCard >= 4.5,
      `${theme.name} textSecondary/surfaceCard contrast too low: ${secondaryOnCard.toFixed(2)}`
    );
    assert.ok(
      buttonContrast >= 4.5,
      `${theme.name} accentContrast/accentPrimary contrast too low: ${buttonContrast.toFixed(2)}`
    );
  }
});

test('Custom theme builder preserves accessible button ink on light and dark accents', () => {
  const darkCustom = buildCustomTheme({
    name: 'Cobalt Moon',
    accentColor: '#ffd60a',
    fontPairId: 'modern-studio',
    cornerStyle: 'round',
    baseMode: 'dark'
  });
  assert.ok(
    getContrastRatio(darkCustom.tokens.accentContrast, darkCustom.tokens.accentPrimary) >= 4.5
  );

  const lightCustom = buildCustomTheme({
    name: 'Warm Parchment',
    accentColor: '#1d4ed8',
    fontPairId: 'classic-atelier',
    cornerStyle: 'sharp',
    baseMode: 'light'
  });
  assert.ok(
    getContrastRatio(lightCustom.tokens.accentContrast, lightCustom.tokens.accentPrimary) >= 4.5
  );
  assert.equal(lightCustom.isDark, false);

  const autoLight = resolveThemeById('royal-night', [], true, false);
  assert.equal(autoLight.id, 'ivory-gallery');
});

test('Saved search matcher evaluates query, category, moonPhase, and coin cap accurately', () => {
  const samplePost: Post = {
    id: 'p_1',
    authorId: 'u_1',
    authorUsername: 'lunaria',
    authorDisplayName: 'Lunaria',
    authorAvatar: 'https://example.com/a.jpg',
    title: 'Silver Crescent Sanctuary',
    description: 'Moonlit calligraphy beneath silent stars',
    imageUrl: 'https://example.com/art.jpg',
    category: 'Calligraphy',
    moonPhase: 'crescent',
    tags: ['moon', 'silver', 'ink'],
    likesCount: 10,
    commentsCount: 2,
    savesCount: 4,
    isFeedbackRequested: false,
    isExpertReviewed: false,
    isForSale: true,
    priceInCoins: 120,
    createdAt: new Date().toISOString()
  };

  const matchingRule: SavedSearchRule = {
    id: 'sr_1',
    userId: 'u_2',
    label: 'Crescent Calligraphy',
    query: 'crescent',
    category: 'Calligraphy',
    moonPhase: 'crescent',
    maxCoins: 150,
    alertsEnabled: true,
    createdAt: new Date().toISOString()
  };

  assert.equal(matchesSavedSearch(samplePost, matchingRule), true);
  assert.equal(matchesSavedSearch(samplePost, { ...matchingRule, maxCoins: 80 }), false);
  assert.equal(matchesSavedSearch(samplePost, { ...matchingRule, moonPhase: 'eclipse' }), false);
});

test('English and Hindi translation dictionaries contain matching keys', () => {
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  const hiKeys = Object.keys(TRANSLATIONS.hi).sort();
  assert.deepEqual(enKeys, hiKeys);
});
