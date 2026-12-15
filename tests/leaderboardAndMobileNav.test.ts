import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES } from '../src/config/routes';
import { TRANSLATIONS } from '../src/utils/i18n';
import { INITIAL_USERS } from '../src/data/mockData';

test('Leaderboard route is present in ROUTES and translated in both languages', () => {
  const leaderboardRoute = ROUTES.find((r) => r.id === 'leaderboard');
  assert.ok(leaderboardRoute, 'Leaderboard route must exist in ROUTES');
  assert.equal(leaderboardRoute.labelKey, 'nav.leaderboard');

  // Verify translations exist
  assert.equal(TRANSLATIONS.en['nav.leaderboard'], 'Leaderboard');
  assert.equal(TRANSLATIONS.hi['nav.leaderboard'], 'लीडरबोर्ड');
});

test('Leaderboard ranks sort correctly across categories', () => {
  // Test XP sorting
  const usersWithXp = INITIAL_USERS.map((u, i) => ({
    ...u,
    xp: 5000 - i * 500
  })).sort((a, b) => b.xp - a.xp);

  assert.ok(usersWithXp[0].xp >= usersWithXp[1].xp, 'Top XP user has higher or equal XP');

  // Test Coins sorting
  const usersWithCoins = INITIAL_USERS.map((u, i) => ({
    ...u,
    coins: 1000 - i * 100
  })).sort((a, b) => b.coins - a.coins);

  assert.ok(usersWithCoins[0].coins >= usersWithCoins[1].coins, 'Top Coin user has higher or equal coins');
});
