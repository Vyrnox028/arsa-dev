import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILT_IN_THEMES,
  BUILT_IN_THEME_LIST,
  getContrastRatio,
  resolveThemeById
} from '../src/config/themes.ts';
import {
  generateProceduralArtworkSvg,
  generateProceduralAvatarSvg,
  generateProceduralBookCoverSvg
} from '../src/utils/proceduralArt.ts';
import {
  INITIAL_BOOKS,
  INITIAL_CRITIQUE_REQUESTS,
  INITIAL_GROWTH_COMPARISONS,
  INITIAL_GROWTH_MILESTONES,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_TOP_ARTISTS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS
} from '../src/data/mockData.ts';

test('Procedural SVG art generators produce deterministic valid SVG data URIs', () => {
  const artA = generateProceduralArtworkSvg('moon-study', 'lunar', 'Silver Horizon');
  const artB = generateProceduralArtworkSvg('moon-study', 'lunar', 'Silver Horizon');
  const artC = generateProceduralArtworkSvg('other-study', 'cosmic', 'Nebula Sketch');
  assert.equal(artA, artB);
  assert.notEqual(artA, artC);
  assert.ok(artA.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(artA).includes('<svg'));

  const avatar = generateProceduralAvatarSvg('lunaria', 'Lunaria Vance');
  assert.ok(avatar.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(avatar).includes('LV'));

  const cover = generateProceduralBookCoverSvg('book-1', 'Ink & Lunar Gold', 'Calligraphy');
  assert.ok(cover.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(cover).includes('Ink &amp; Lunar Gold'));
});

test('Zero external HTTP(S) image URLs exist across seeded Stage 1 data', () => {
  const urls: string[] = [
    ...INITIAL_USERS.flatMap((u) => [u.avatarUrl, u.bannerUrl || '']),
    ...INITIAL_POSTS.flatMap((p) => [p.imageUrl, p.authorAvatar]),
    ...INITIAL_BOOKS.flatMap((b) => [b.coverUrl, ...b.pages.map((pg) => pg.imageUrl)]),
    ...INITIAL_TOP_ARTISTS.map((a) => a.avatarUrl),
    ...INITIAL_CRITIQUE_REQUESTS.flatMap((r) => [r.imageUrl, r.artistAvatar]),
    ...INITIAL_GROWTH_MILESTONES.map((m) => m.artworkImageUrl),
    ...INITIAL_GROWTH_COMPARISONS.flatMap((c) => [
      c.beforeImageUrl || '',
      c.afterImageUrl || '',
      c.olderArtwork?.imageUrl || '',
      c.newerArtwork?.imageUrl || ''
    ]),
    ...INITIAL_NOTIFICATIONS.map((n) => n.actorAvatar)
  ].filter(Boolean);

  for (const url of urls) {
    assert.equal(
      /^https?:\/\//i.test(url),
      false,
      `Found prohibited external image URL: ${url}`
    );
    assert.ok(
      url.startsWith('data:image/svg+xml'),
      `Expected procedural SVG data URI, got: ${url.slice(0, 48)}`
    );
  }
});

test('Royal Night default theme uses Cormorant Garamond + Inter and passes WCAG AA contrast', () => {
  const royal = BUILT_IN_THEMES['royal-night'];
  assert.ok(royal.tokens.fontDisplay.includes('Cormorant Garamond'));
  assert.ok(royal.tokens.fontBody.includes('Inter'));
  assert.equal(resolveThemeById(undefined).id, 'royal-night');
  assert.equal(BUILT_IN_THEME_LIST[0].id, 'royal-night');

  for (const th of BUILT_IN_THEME_LIST) {
    assert.ok(getContrastRatio(th.tokens.textPrimary, th.tokens.surfaceCard) >= 4.5);
    assert.ok(getContrastRatio(th.tokens.accentContrast, th.tokens.accentPrimary) >= 4.5);
  }
});

test('Fresh user seed begins with exactly 100 starting Arsa Coins Welcome Sanctuary Grant', () => {
  const startingBalance = INITIAL_TRANSACTIONS.reduce((sum, tx) => sum + tx.amount, 0);
  assert.equal(startingBalance, 100);
  assert.ok(
    INITIAL_TRANSACTIONS.some((tx) => tx.title === 'Welcome Sanctuary Grant' && tx.amount === 100)
  );
});
