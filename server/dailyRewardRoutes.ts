import { Router, Request, Response } from 'express';
import {
  MS_PER_DAY,
  DAILY_REWARD_COINS,
  DAILY_REWARD_XP,
  getUtcDayKey,
  getNextUtcMidnight,
  isClaimedForUtcDay
} from '../src/utils/dailyRewardTimer';

export interface ServerDailyRewardRecord {
  userId: string;
  lastClaimedAt: string | null;
  lastClaimedUtcDay: string | null;
  streak: number;
  totalClaims: number;
}

export class DailyRewardStore {
  private records = new Map<string, ServerDailyRewardRecord>();

  private normalizeUserId(raw: unknown): string {
    if (typeof raw !== 'string') return '';
    return raw.trim().slice(0, 128);
  }

  public getStatus(rawUserId: unknown, nowMs: number = Date.now()) {
    const userId = this.normalizeUserId(rawUserId);
    const serverNow = Number.isFinite(nowMs) ? nowMs : Date.now();
    const utcDayKey = getUtcDayKey(serverNow);
    const yesterdayKey = getUtcDayKey(serverNow - MS_PER_DAY);
    const nextResetAt = getNextUtcMidnight(serverNow);

    const record = userId ? this.records.get(userId) : undefined;
    const claimedToday = Boolean(
      record &&
        (record.lastClaimedUtcDay === utcDayKey ||
          isClaimedForUtcDay(record.lastClaimedAt, serverNow))
    );

    const effectiveStreak =
      record &&
      (record.lastClaimedUtcDay === utcDayKey || record.lastClaimedUtcDay === yesterdayKey)
        ? record.streak
        : 0;

    return {
      success: true,
      serverNow,
      utcDayKey,
      nextResetAt,
      lastClaimedAt: record?.lastClaimedAt ?? null,
      claimedToday,
      streak: effectiveStreak,
      rewardCoins: DAILY_REWARD_COINS,
      rewardXp: DAILY_REWARD_XP
    };
  }

  public claim(rawUserId: unknown, nowMs: number = Date.now()) {
    const userId = this.normalizeUserId(rawUserId);
    if (!userId) {
      return {
        statusCode: 400,
        body: {
          success: false,
          code: 'INVALID_USER',
          message: 'A valid userId is required to claim the Daily Moonlight Reward.'
        }
      };
    }

    const serverNow = Number.isFinite(nowMs) ? nowMs : Date.now();
    const utcDayKey = getUtcDayKey(serverNow);
    const yesterdayKey = getUtcDayKey(serverNow - MS_PER_DAY);
    const nextResetAt = getNextUtcMidnight(serverNow);

    const existing = this.records.get(userId);
    const alreadyClaimed = Boolean(
      existing &&
        (existing.lastClaimedUtcDay === utcDayKey ||
          isClaimedForUtcDay(existing.lastClaimedAt, serverNow))
    );

    if (alreadyClaimed && existing) {
      return {
        statusCode: 409,
        body: {
          success: false,
          code: 'ALREADY_CLAIMED_TODAY',
          message: 'Daily Moonlight Reward already claimed for today. Next moonrise at 00:00 UTC.',
          serverNow,
          utcDayKey,
          nextResetAt,
          lastClaimedAt: existing.lastClaimedAt,
          claimedToday: true,
          streak: existing.streak,
          rewardCoins: DAILY_REWARD_COINS,
          rewardXp: DAILY_REWARD_XP
        }
      };
    }

    const nextStreak =
      existing && existing.lastClaimedUtcDay === yesterdayKey ? existing.streak + 1 : 1;
    const claimedIso = new Date(serverNow).toISOString();

    const updated: ServerDailyRewardRecord = {
      userId,
      lastClaimedAt: claimedIso,
      lastClaimedUtcDay: utcDayKey,
      streak: nextStreak,
      totalClaims: (existing?.totalClaims ?? 0) + 1
    };
    this.records.set(userId, updated);

    return {
      statusCode: 200,
      body: {
        success: true,
        serverNow,
        utcDayKey,
        nextResetAt,
        lastClaimedAt: claimedIso,
        claimedToday: true,
        streak: nextStreak,
        rewardCoins: DAILY_REWARD_COINS,
        rewardXp: DAILY_REWARD_XP,
        message: `Daily Moonlight Reward claimed! +${DAILY_REWARD_COINS} Coins & +${DAILY_REWARD_XP} XP credited.`
      }
    };
  }
}

export const dailyRewardStore = new DailyRewardStore();

const router = Router();

router.get('/rewards/daily-status', (req: Request, res: Response) => {
  const userId = typeof req.query.userId === 'string' ? req.query.userId : '';
  if (!userId.trim()) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_USER',
      message: 'userId query parameter is required.'
    });
  }
  const status = dailyRewardStore.getStatus(userId);
  return res.json(status);
});

router.post('/rewards/daily-claim', (req: Request, res: Response) => {
  const userId = req.body?.userId;
  const result = dailyRewardStore.claim(userId);
  return res.status(result.statusCode).json(result.body);
});

export default router;
