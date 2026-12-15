import { useEffect, useRef, useState } from 'react';
import {
  computeRemainingTime,
  RemainingTimeResult
} from '../utils/dailyRewardTimer';

interface UseDailyRewardCountdownOptions {
  nextResetAt: number;
  serverOffsetMs: number;
  claimedToday: boolean;
  onResetDue?: () => void | Promise<void>;
}

const INITIAL_PLACEHOLDER: RemainingTimeResult = {
  totalMs: 0,
  totalSeconds: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  formattedHms: '--:--:--',
  isResetDue: false,
  isFinalMinute: false,
  dayProgress: 0
};

/**
 * Post-mount UTC countdown hook anchored to an absolute `nextResetAt` timestamp.
 * Avoids decrementing counters, compensates for clock skew, recomputes on tab focus,
 * and invokes `onResetDue` once when remaining time reaches zero.
 */
export function useDailyRewardCountdown({
  nextResetAt,
  serverOffsetMs,
  claimedToday,
  onResetDue
}: UseDailyRewardCountdownOptions) {
  const [hasMounted, setHasMounted] = useState(false);
  const [remaining, setRemaining] = useState<RemainingTimeResult>(INITIAL_PLACEHOLDER);
  const resetTriggeredForTargetRef = useRef<number | null>(null);
  const onResetDueRef = useRef(onResetDue);

  onResetDueRef.current = onResetDue;

  useEffect(() => {
    setHasMounted(true);

    const evaluateTick = () => {
      const next = computeRemainingTime(nextResetAt, Date.now(), serverOffsetMs);
      setRemaining(next);

      if (
        next.isResetDue &&
        resetTriggeredForTargetRef.current !== nextResetAt
      ) {
        resetTriggeredForTargetRef.current = nextResetAt;
        if (onResetDueRef.current) {
          void onResetDueRef.current();
        }
      }
    };

    evaluateTick();

    const intervalId = window.setInterval(evaluateTick, 1000);

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        evaluateTick();
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, [nextResetAt, serverOffsetMs, claimedToday]);

  return {
    hasMounted,
    ...remaining
  };
}
