export const MS_PER_DAY = 86_400_000;
export const DAILY_REWARD_COINS = 10;
export const DAILY_REWARD_XP = 50;

export interface RemainingTimeResult {
  totalMs: number;
  totalSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedHms: string;
  isResetDue: boolean;
  isFinalMinute: boolean;
  dayProgress: number; // 0 (just reset) -> 1 (reset imminent)
}

/**
 * Safely coerces an unknown timestamp value (number, ISO string, Date) to finite epoch ms.
 * Returns null when invalid or missing.
 */
export function toSafeEpochMs(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

/**
 * Returns the canonical UTC calendar date string ("YYYY-MM-DD") for a given epoch timestamp.
 * Avoids local timezone or DST discrepancies.
 */
export function getUtcDayKey(nowMs: number = Date.now()): string {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  return new Date(safeNow).toISOString().slice(0, 10);
}

/**
 * Computes the start of the current UTC day (00:00:00.000 UTC).
 */
export function getCurrentUtcMidnight(nowMs: number = Date.now()): number {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const d = new Date(safeNow);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0);
}

/**
 * Computes the next fixed reset moment (00:00:00.000 UTC of the following UTC day).
 * Always strictly greater than nowMs, immune to local timezone and DST transitions.
 */
export function getNextUtcMidnight(nowMs: number = Date.now()): number {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const d = new Date(safeNow);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
}

/**
 * Determines whether a claim timestamp falls within the same UTC day as `nowMs`.
 * First-time users (null/undefined/invalid) always return false.
 */
export function isClaimedForUtcDay(
  lastClaimedAt: string | number | Date | null | undefined,
  nowMs: number = Date.now()
): boolean {
  const claimedMs = toSafeEpochMs(lastClaimedAt);
  if (claimedMs === null) return false;
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  return getUtcDayKey(claimedMs) === getUtcDayKey(safeNow);
}

/**
 * Formats a non-negative millisecond duration as "HH:MM:SS".
 * Never returns negative numbers or NaN.
 */
export function formatDurationHms(durationMs: number): string {
  const safeMs = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0')
  ].join(':');
}

/**
 * Computes remaining time against an absolute target timestamp (`nextResetAtMs`),
 * factoring in optional `serverOffsetMs` (`serverNow - clientNow`) to neutralize clock skew.
 */
export function computeRemainingTime(
  nextResetAtMs: number | null | undefined,
  clientNowMs: number = Date.now(),
  serverOffsetMs: number = 0
): RemainingTimeResult {
  const safeClientNow = Number.isFinite(clientNowMs) ? clientNowMs : Date.now();
  const safeOffset = Number.isFinite(serverOffsetMs) ? serverOffsetMs : 0;
  const effectiveNow = safeClientNow + safeOffset;

  const parsedTarget = toSafeEpochMs(nextResetAtMs);
  const targetMs = parsedTarget !== null ? parsedTarget : getNextUtcMidnight(effectiveNow);

  const rawDiff = targetMs - effectiveNow;
  const totalMs = Number.isFinite(rawDiff) ? Math.max(0, rawDiff) : 0;
  const isResetDue = effectiveNow >= targetMs;
  const isFinalMinute = totalMs > 0 && totalMs <= 60_000;

  const totalSeconds = Math.floor(totalMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const rawProgress = 1 - totalMs / MS_PER_DAY;
  const dayProgress = Number.isFinite(rawProgress)
    ? Math.min(1, Math.max(0, rawProgress))
    : 0;

  return {
    totalMs,
    totalSeconds,
    hours,
    minutes,
    seconds,
    formattedHms: formatDurationHms(totalMs),
    isResetDue,
    isFinalMinute,
    dayProgress
  };
}

/**
 * Calculates server-to-client clock skew offset in milliseconds:
 * effectiveNow = Date.now() + offset
 */
export function computeClockSkewOffset(
  serverNowMs: number | string | null | undefined,
  clientNowMs: number = Date.now()
): number {
  const parsedServer = toSafeEpochMs(serverNowMs);
  const safeClient = Number.isFinite(clientNowMs) ? clientNowMs : Date.now();
  if (parsedServer === null) return 0;
  return parsedServer - safeClient;
}
