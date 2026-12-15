import React, { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEffects } from '../utils/audioEffects';
import { BrandLogo } from './BrandLogo';

interface ArsaStartupSplashProps {
  onComplete?: () => void;
  forceShow?: boolean;
}

export const ArsaStartupSplash: React.FC<ArsaStartupSplashProps> = ({
  onComplete,
  forceShow = false
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    // Check reduced-motion preference
    try {
      if (typeof window !== 'undefined' && window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setPrefersReducedMotion(mediaQuery.matches);
      }
    } catch {
      // Fallback safe
    }

    // Play subtle ambient startup chime if audio is enabled
    try {
      const timer = setTimeout(() => {
        soundEffects.playMoonChime();
      }, 150);
      return () => clearTimeout(timer);
    } catch {
      // Ignore audio error safely
    }
  }, []);

  const finishSplash = () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    setIsFadingOut(true);

    const exitTimer = setTimeout(() => {
      setIsVisible(false);
      if (onComplete) onComplete();
    }, 320);

    return () => clearTimeout(exitTimer);
  };

  useEffect(() => {
    // Total sequence duration ~1.2s - 1.35s
    const totalDuration = prefersReducedMotion ? 400 : 1300;

    const mainTimer = setTimeout(() => {
      finishSplash();
    }, totalDuration);

    // Guaranteed hard safety fallback at 1.8s
    const safetyTimer = setTimeout(() => {
      if (!hasFinishedRef.current) {
        finishSplash();
      }
    }, 1800);

    return () => {
      clearTimeout(mainTimer);
      clearTimeout(safetyTimer);
    };
  }, [prefersReducedMotion]);

  if (!isVisible && !forceShow) return null;

  return (
    <div
      onClick={finishSplash}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none overflow-hidden cursor-pointer transition-all duration-300 ${
        isFadingOut
          ? 'opacity-0 scale-[1.02] filter blur-[2px] pointer-events-none'
          : 'opacity-100 scale-100 filter blur-0'
      }`}
      style={{
        backgroundColor: '#070b1e',
        backgroundImage: `
          radial-gradient(ellipse at 85% 15%, rgba(226, 190, 104, 0.14) 0%, transparent 45%),
          radial-gradient(ellipse at 15% 25%, rgba(159, 180, 255, 0.1) 0%, transparent 45%),
          radial-gradient(circle at 50% 50%, rgba(13, 19, 51, 0.92) 0%, transparent 72%),
          radial-gradient(2px 2px at 15% 20%, rgba(247, 243, 235, 0.85), rgba(0,0,0,0)),
          radial-gradient(2px 2px at 80% 30%, rgba(226, 190, 104, 0.78), rgba(0,0,0,0)),
          radial-gradient(1.5px 1.5px at 25% 75%, rgba(247, 243, 235, 0.65), rgba(0,0,0,0)),
          radial-gradient(2px 2px at 70% 80%, rgba(242, 217, 141, 0.68), rgba(0,0,0,0)),
          radial-gradient(1px 1px at 45% 18%, rgba(247, 243, 235, 0.9), rgba(0,0,0,0)),
          radial-gradient(1.5px 1.5px at 60% 65%, rgba(226, 190, 104, 0.72), rgba(0,0,0,0))
        `
      }}
      role="banner"
      aria-label="Arsa 2.0 Startup Animation"
    >
      {/* Background Soft Glow Nebula */}
      <div className="absolute w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] rounded-full bg-gradient-to-tr from-[#e2be68]/16 via-[#0d1333]/35 to-[#f7f3eb]/10 blur-3xl pointer-events-none animate-arsa-aura" />

      {/* =====================================================================
          PREMIUM ARSA SIGNATURE SHOOTING STAR
          Upper-right to center-left diagonal trajectory with celestial gradient
          ===================================================================== */}
      {!prefersReducedMotion && (
        <div
          className="absolute top-[12%] right-[16%] sm:top-[10%] sm:right-[18%] pointer-events-none z-10"
          aria-hidden="true"
        >
          {/* Desktop Shooting Star (Responsive Trajectory) */}
          <div className="hidden sm:block animate-shooting-star-desktop">
            <div className="relative flex items-center">
              {/* Soft Ambient Luminous Beam (Outer Blur) */}
              <div
                className="absolute right-0 h-[3px] w-[220px] rounded-full opacity-60 filter blur-[3px]"
                style={{
                  background: 'linear-gradient(to left, rgba(232,236,245,1) 0%, rgba(159,180,255,0.88) 30%, rgba(159,180,255,0.45) 65%, rgba(242,217,141,0.18) 88%, transparent 100%)'
                }}
              />

              {/* Crisp Focused Luminous Core Trail */}
              <div
                className="h-[1.5px] w-[190px] rounded-full"
                style={{
                  background: 'linear-gradient(to left, #e8ecf5 0%, #9fb4ff 38%, rgba(159,180,255,0.45) 75%, transparent 100%)',
                  boxShadow: '0 0 8px rgba(159, 180, 255, 0.85), 0 0 16px rgba(232, 236, 245, 0.55)'
                }}
              />

              {/* Brilliant Specular Star Head */}
              <div className="relative -ml-1 flex items-center justify-center star-glow-effect">
                {/* 4-Point Specular Flare */}
                <div className="absolute w-4 h-4 bg-[#e8ecf5]/90 rounded-full filter blur-[1px]" />
                <div className="absolute w-5 h-[1.5px] bg-[#e8ecf5] rounded-full" />
                <div className="absolute w-[1.5px] h-5 bg-[#e8ecf5] rounded-full" />
                {/* Diamond Radiant Core */}
                <div className="w-2.5 h-2.5 bg-[#e8ecf5] rounded-full shadow-[0_0_12px_#9fb4ff,0_0_24px_#e8ecf5]" />
              </div>
            </div>
          </div>

          {/* Mobile Shooting Star (Compact Trajectory for Android phones) */}
          <div className="block sm:hidden animate-shooting-star-mobile">
            <div className="relative flex items-center">
              {/* Soft Outer Trail Blur */}
              <div
                className="absolute right-0 h-[2.5px] w-[140px] rounded-full opacity-60 filter blur-[2px]"
                style={{
                  background: 'linear-gradient(to left, rgba(232,236,245,1) 0%, rgba(159,180,255,0.85) 35%, rgba(159,180,255,0.4) 70%, transparent 100%)'
                }}
              />

              {/* Crisp Core Trail */}
              <div
                className="h-[1.2px] w-[120px] rounded-full"
                style={{
                  background: 'linear-gradient(to left, #e8ecf5 0%, #9fb4ff 40%, rgba(159,180,255,0.4) 75%, transparent 100%)',
                  boxShadow: '0 0 6px rgba(159, 180, 255, 0.8)'
                }}
              />

              {/* Star Head */}
              <div className="relative -ml-1 flex items-center justify-center star-glow-effect">
                <div className="absolute w-3.5 h-[1.2px] bg-[#e8ecf5] rounded-full" />
                <div className="absolute w-[1.2px] h-3.5 bg-[#e8ecf5] rounded-full" />
                <div className="w-2 h-2 bg-[#e8ecf5] rounded-full shadow-[0_0_8px_#9fb4ff,0_0_16px_#e8ecf5]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          CENTER ARSA LOGO & BRANDING
          Fades and scales into view while the shooting star sweeps the sky
          ===================================================================== */}
      <div className="relative z-20 flex flex-col items-center gap-4 text-center px-4">
        <div className="animate-arsa-logo">
          <BrandLogo size="splash" showWordmark={false} />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-[#f7f3eb] via-[#f2d98d] to-[#e2be68] bg-clip-text text-transparent">
              ARSA
            </h1>
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#e2be68]/15 border border-[#e2be68]/45 text-[#f2d98d]">
              <Sparkles className="w-3 h-3 text-[#f2d98d]" />
              <span>2.0</span>
            </span>
          </div>

          <p className="animate-arsa-subtitle text-xs sm:text-sm font-medium text-[#d8d2c7] tracking-wide">
            Seen, heard, rewarded · Moonlit Royal Gallery
          </p>
        </div>

        <div className="w-32 sm:w-44 h-[2px] bg-[#f7f3eb]/12 rounded-full overflow-hidden mt-3">
          <div className="h-full bg-gradient-to-r from-[#f7f3eb] via-[#f2d98d] to-[#e2be68] rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};
