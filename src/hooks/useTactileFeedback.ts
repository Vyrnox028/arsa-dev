import { useEffect, useCallback } from 'react';
import { soundEffects } from '../utils/audioEffects';

/**
 * useTactileFeedback
 *
 * Automatically intercepts interactions on all buttons with the 'tactile-btn' class
 * (and any elements marked with data-tactile="true" or primary interactive controls),
 * triggering subtle haptic-like micro-audio synthesis, device micro-vibrations,
 * and liquid squash/stretch deformation physics.
 */
export function useTactileFeedback() {
  const triggerTactile = useCallback((type: 'crisp' | 'liquid' | 'soft' | 'switch' = 'liquid') => {
    soundEffects.playTactileClick(type);
  }, []);

  useEffect(() => {
    // Throttle to avoid audio stack overflows on super rapid gestures
    let lastPlayedTime = 0;
    const MIN_INTERVAL_MS = 45;

    const handlePointerDown = (e: MouseEvent | TouchEvent | PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Find closest tactile interactive element
      const tactileElement = target.closest(
        '.tactile-btn, [data-tactile="true"], .arsa-rainbow-btn, .lunar-silver-btn, button:not([disabled])'
      ) as HTMLElement | null;

      if (!tactileElement) return;

      // Avoid double triggering if an explicit sub-handler or disabled
      if (tactileElement.hasAttribute('disabled') || tactileElement.getAttribute('aria-disabled') === 'true') {
        return;
      }

      const now = performance.now();
      if (now - lastPlayedTime < MIN_INTERVAL_MS) {
        return;
      }
      lastPlayedTime = now;

      // Determine tactile personality based on element characteristics
      let soundType: 'crisp' | 'liquid' | 'soft' | 'switch' = 'liquid';
      if (tactileElement.classList.contains('arsa-rainbow-btn') || tactileElement.classList.contains('lunar-silver-btn')) {
        soundType = 'liquid';
      } else if (tactileElement.dataset.tactileType) {
        soundType = tactileElement.dataset.tactileType as any;
      }

      soundEffects.playTactileClick(soundType);

      // Add a dynamic liquid ripple class for visual micro-expansion
      tactileElement.classList.add('tactile-squish-active');
      setTimeout(() => {
        tactileElement.classList.remove('tactile-squish-active');
      }, 220);
    };

    // Attach global passive pointerdown listener for near-instant zero-latency response
    window.addEventListener('pointerdown', handlePointerDown, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
    };
  }, []);

  return {
    triggerTactile,
    playClick: () => soundEffects.playTactileClick('crisp'),
    playLiquidClick: () => soundEffects.playTactileClick('liquid'),
    playSoftClick: () => soundEffects.playTactileClick('soft'),
  };
}
