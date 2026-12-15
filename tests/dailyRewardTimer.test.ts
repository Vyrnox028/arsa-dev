import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MS_PER_DAY,
  getUtcDayKey,
  getCurrentUtcMidnight,
  getNextUtcMidnight,
  isClaimedForUtcDay,
  formatDurationHms,
  computeRemainingTime,
  computeClockSkewOffset
} from '../src/utils/dailyRewardTimer.ts';
import { DailyRewardStore } from '../server/dailyRewardRoutes.ts';

test('first-time user with null/undefined lastClaimedAt is immediately claimable', () => {
  const now = Date.UTC(2026, 11, 9, 14, 30, 0);
  assert.equal(isClaimedForUtcDay(null, now), false);
  assert.equal(isClaimedForUtcDay(undefined, now), false);
  assert.equal(isClaimedForUtcDay('', now), false);

  const store = new DailyRewardStore();
  const status = store.getStatus('new-artist-1', now);
  assert.equal(status.claimedToday, false);
  assert.equal(status.lastClaimedAt, null);
  assert.equal(status.streak, 0);
  assert.equal(status.nextResetAt, Date.UTC(2026, 11, 10, 0, 0, 0, 0));
});

test('computes fixed 00:00 UTC next reset and HH:MM:SS without negative or NaN values', () => {
  const now = Date.UTC(2026, 11, 9, 18, 45, 30, 0); // 18:45:30 UTC -> 05:14:30 left
  const nextResetAt = getNextUtcMidnight(now);
  assert.equal(nextResetAt, Date.UTC(2026, 11, 10, 0, 0, 0, 0));

  const remaining = computeRemainingTime(nextResetAt, now, 0);
  assert.equal(remaining.formattedHms, '05:14:30');
  assert.equal(remaining.hours, 5);
  assert.equal(remaining.minutes, 14);
  assert.equal(remaining.seconds, 30);
  assert.equal(remaining.isResetDue, false);
  assert.equal(remaining.isFinalMinute, false);

  assert.equal(formatDurationHms(-5000), '00:00:00');
  assert.equal(formatDurationHms(Number.NaN), '00:00:00');
  assert.equal(formatDurationHms(Number.POSITIVE_INFINITY), '00:00:00');
});

test('handles UTC midnight boundary, final minute pulse, and rollover while page stays open', () => {
  const justBeforeMidnight = Date.UTC(2026, 11, 9, 23, 59, 45, 0); // 15s left
  const nextResetAt = getNextUtcMidnight(justBeforeMidnight);
  assert.equal(nextResetAt, Date.UTC(2026, 11, 10, 0, 0, 0, 0));

  const finalMinute = computeRemainingTime(nextResetAt, justBeforeMidnight, 0);
  assert.equal(finalMinute.formattedHms, '00:00:15');
  assert.equal(finalMinute.isFinalMinute, true);
  assert.equal(finalMinute.isResetDue, false);

  // Page stays open across 00:00:00.000 UTC
  const exactMidnight = Date.UTC(2026, 11, 10, 0, 0, 0, 0);
  const atZero = computeRemainingTime(nextResetAt, exactMidnight, 0);
  assert.equal(atZero.formattedHms, '00:00:00');
  assert.equal(atZero.totalMs, 0);
  assert.equal(atZero.isResetDue, true);

  // Claim from previous UTC day no longer counts on the new UTC day
  assert.equal(isClaimedForUtcDay(justBeforeMidnight, justBeforeMidnight), true);
  assert.equal(isClaimedForUtcDay(justBeforeMidnight, exactMidnight), false);
});

test('handles offline return (passed nextResetAt) and client/server clock skew', () => {
  const serverNow = Date.UTC(2026, 11, 9, 23, 50, 0, 0);
  // Client clock is erroneously 2 hours behind server
  const skewedClientNow = serverNow - 2 * 3_600_000;
  const offset = computeClockSkewOffset(serverNow, skewedClientNow);
  assert.equal(offset, 2 * 3_600_000);

  const nextResetAt = getNextUtcMidnight(serverNow); // 2026-12-10 00:00:00 UTC
  const remaining = computeRemainingTime(nextResetAt, skewedClientNow, offset);
  assert.equal(remaining.formattedHms, '00:10:00');
  assert.equal(remaining.isResetDue, false);

  // User goes offline for hours and returns well past nextResetAt
  const returnedLater = nextResetAt + 3 * 3_600_000;
  const expired = computeRemainingTime(nextResetAt, returnedLater, 0);
  assert.equal(expired.formattedHms, '00:00:00');
  assert.equal(expired.totalMs, 0);
  assert.equal(expired.isResetDue, true);
});

test('UTC helpers avoid DST drift across spring-forward / fall-back dates', () => {
  const springDstUtc = Date.UTC(2026, 2, 8, 12, 0, 0, 0);
  assert.equal(getUtcDayKey(springDstUtc), '2026-03-08');
  assert.equal(
    getNextUtcMidnight(springDstUtc) - getCurrentUtcMidnight(springDstUtc),
    MS_PER_DAY
  );
});

test('DailyRewardStore enforces 1 claim per UTC day, tracks streaks, and resets on UTC rollover', () => {
  const store = new DailyRewardStore();
  const day1 = Date.UTC(2026, 11, 9, 10, 0, 0);
  const day1Later = Date.UTC(2026, 11, 9, 23, 59, 59, 999);
  const day2 = Date.UTC(2026, 11, 10, 0, 0, 0, 0);
  const day4Skipped = Date.UTC(2026, 11, 12, 8, 0, 0, 0);

  const firstClaim = store.claim('artist-luna', day1);
  assert.equal(firstClaim.statusCode, 200);
  assert.equal(firstClaim.body.claimedToday, true);
  assert.equal(firstClaim.body.streak, 1);

  const duplicateSameDay = store.claim('artist-luna', day1Later);
  assert.equal(duplicateSameDay.statusCode, 409);
  assert.equal(duplicateSameDay.body.code, 'ALREADY_CLAIMED_TODAY');

  // Next UTC day at 00:00:00.000Z: claimable again and streak increments
  const statusDay2 = store.getStatus('artist-luna', day2);
  assert.equal(statusDay2.claimedToday, false);
  assert.equal(statusDay2.streak, 1);

  const secondClaim = store.claim('artist-luna', day2);
  assert.equal(secondClaim.statusCode, 200);
  assert.equal(secondClaim.body.streak, 2);

  // Skipped a full UTC day: streak resets to 0 before claim and 1 on claim
  const statusAfterSkip = store.getStatus('artist-luna', day4Skipped);
  assert.equal(statusAfterSkip.claimedToday, false);
  assert.equal(statusAfterSkip.streak, 0);

  const claimAfterSkip = store.claim('artist-luna', day4Skipped);
  assert.equal(claimAfterSkip.statusCode, 200);
  assert.equal(claimAfterSkip.body.streak, 1);
});
