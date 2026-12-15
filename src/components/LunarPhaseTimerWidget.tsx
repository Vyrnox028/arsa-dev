import React from 'react';
import { Sparkles, CheckCircle2, Moon } from 'lucide-react';
import { useArsa } from '../context/ArsaContext';
import { useDailyRewardCountdown } from '../hooks/useDailyRewardCountdown';
import { soundEffects } from '../utils/audioEffects';

interface LunarPhaseTimerWidgetProps {
  variant?: 'full' | 'compact';
}

export const LunarPhaseTimerWidget: React.FC<LunarPhaseTimerWidgetProps> = ({
  variant = 'full'
}) => {
  const {
    dailyRewardStatus,
    claimDailyBonus,
    refreshDailyRewardStatus
  } = useArsa();

  const {
    hasMounted,
    formattedHms,
    isFinalMinute,
    dayProgress
  } = useDailyRewardCountdown({
    nextResetAt: dailyRewardStatus.nextResetAt,
    serverOffsetMs: dailyRewardStatus.serverOffsetMs,
    claimedToday: dailyRewardStatus.claimedToday,
    onResetDue: refreshDailyRewardStatus
  });

  const handleClaim = async () => {
    if (dailyRewardStatus.claimedToday || dailyRewardStatus.isClaiming) return;
    soundEffects.playMoonChime();
    const res = await claimDailyBonus();
    if (res.success) {
      soundEffects.playCelebration();
    }
  };

  // SVG lunar ring math
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const progressFraction = dailyRewardStatus.claimedToday ? dayProgress : 1;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, progressFraction)));

  // Inner lunar illumination crescent width offset (waxing toward full moon as reset nears)
  const shadowCx = 24 - progressFraction * 18;

  const isReady = !dailyRewardStatus.claimedToday;
  const pulseClass = isFinalMinute && dailyRewardStatus.claimedToday ? 'lunar-final-minute-glow' : '';

  if (variant === 'compact') {
    return (
      <div
        className={`flex flex-wrap items-center gap-2.5 rounded-2xl px-3 py-2 bg-[#05070f]/75 border border-[#e8ecf5]/15 backdrop-blur-md transition-all ${pulseClass}`}
      >
        {/* Mini Lunar Phase Disc */}
        <div className="relative w-9 h-9 shrink-0 flex items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 48 48" className="w-9 h-9 -rotate-90">
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="rgba(232, 236, 245, 0.14)"
              strokeWidth="2.5"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke={isReady ? '#f2d98d' : '#9fb4ff'}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700"
            />
          </svg>
          <svg viewBox="0 0 48 48" className="w-6 h-6 absolute inset-0 m-auto">
            <defs>
              <mask id="lunarCompactMask">
                <circle cx="24" cy="24" r="14" fill="white" />
                {!isReady && <circle cx={shadowCx} cy="24" r="13.5" fill="black" />}
              </mask>
            </defs>
            <circle cx="24" cy="24" r="14" fill="rgba(159, 180, 255, 0.15)" />
            <circle
              cx="24"
              cy="24"
              r="14"
              fill={isReady ? '#f2d98d' : '#e8ecf5'}
              mask="url(#lunarCompactMask)"
            />
          </svg>
        </div>

        {/* Countdown Readout */}
        <div className="min-w-0 pr-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#b4bfd8]">
            {isReady ? 'Daily Moonlight Reward' : 'Next moonrise in'}
          </div>
          <div
            className={`font-mono text-xs font-bold tabular-nums ${
              isReady ? 'text-[#f2d98d]' : 'text-[#e8ecf5]'
            }`}
            suppressHydrationWarning
          >
            {isReady
              ? 'Moonrise ready • +10 🪙'
              : hasMounted
              ? `${formattedHms} UTC`
              : '--:--:-- UTC'}
          </div>
        </div>

        <button
          onClick={handleClaim}
          disabled={!isReady || dailyRewardStatus.isClaiming}
          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all tactile-btn ${
            isReady ? 'lunar-moonrise-btn cursor-pointer' : 'lunar-eclipsed-btn cursor-not-allowed'
          }`}
          title={
            isReady
              ? 'Claim your Daily Moonlight Reward (+10 Coins & +50 XP)'
              : 'Already claimed for today — resets at 00:00 UTC'
          }
        >
          {isReady ? (
            <>
              <Moon className="w-3.5 h-3.5 fill-[#05070f] text-[#05070f]" />
              <span>{dailyRewardStatus.isClaiming ? 'Claiming...' : 'Claim Moonlight'}</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#9fb4ff]" />
              <span>Claimed</span>
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 bg-[#05070f]/80 border border-[#e8ecf5]/15 backdrop-blur-xl transition-all space-y-4 ${pulseClass}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Lunar Phase Progress Disc */}
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 48 48" className="w-14 h-14 -rotate-90">
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="rgba(232, 236, 245, 0.14)"
                strokeWidth="2.5"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke={isReady || isFinalMinute ? '#f2d98d' : '#9fb4ff'}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700"
              />
            </svg>
            <svg viewBox="0 0 48 48" className="w-9 h-9 absolute inset-0 m-auto">
              <defs>
                <mask id="lunarFullMask">
                  <circle cx="24" cy="24" r="14" fill="white" />
                  {!isReady && <circle cx={shadowCx} cy="24" r="13.5" fill="black" />}
                </mask>
              </defs>
              <circle cx="24" cy="24" r="14" fill="rgba(159, 180, 255, 0.12)" />
              <circle
                cx="24"
                cy="24"
                r="14"
                fill={isReady ? '#f2d98d' : '#e8ecf5'}
                mask="url(#lunarFullMask)"
              />
            </svg>
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9fb4ff]">
                Daily Moonlight Reward
              </span>
              {dailyRewardStatus.streak > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f2d98d]/15 text-[#f2d98d] border border-[#f2d98d]/30">
                  {dailyRewardStatus.streak} Night Streak
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-xs text-[#b4bfd8] font-medium">
                {isReady ? 'Moonrise ready' : 'Next moonrise in'}
              </span>
              <span
                className={`font-mono text-lg sm:text-xl font-extrabold tracking-tight tabular-nums ${
                  isReady || isFinalMinute ? 'text-[#f2d98d]' : 'text-[#e8ecf5]'
                }`}
                suppressHydrationWarning
              >
                {hasMounted ? formattedHms : '--:--:--'}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#7f8cae]">
                00:00 UTC
              </span>
            </div>
          </div>
        </div>

        {/* Moonrise vs Eclipsed Claim Button */}
        <button
          onClick={handleClaim}
          disabled={!isReady || dailyRewardStatus.isClaiming}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all tactile-btn shrink-0 ${
            isReady ? 'lunar-moonrise-btn cursor-pointer' : 'lunar-eclipsed-btn cursor-not-allowed'
          }`}
        >
          {isReady ? (
            <>
              <Sparkles className="w-4 h-4 text-[#05070f]" />
              <span>
                {dailyRewardStatus.isClaiming
                  ? 'Gathering Moonlight...'
                  : 'Claim Daily Moonlight (+10 🪙)'}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#9fb4ff]" />
              <span>Eclipsed Until 00:00 UTC</span>
            </>
          )}
        </button>
      </div>

      {dailyRewardStatus.error && (
        <p className="text-[11px] text-[#f2d98d]/90 font-medium">
          {dailyRewardStatus.error}
        </p>
      )}
    </div>
  );
};
