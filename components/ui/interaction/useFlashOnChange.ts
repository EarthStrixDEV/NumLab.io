'use client';

import { useRef, useState, useEffect } from 'react';

/**
 * Returns `true` for 200ms after `value` changes, then `false`.
 *
 * Caller attaches a conditional `.flashing` class to trigger the pulse
 * animation defined in `interaction.css`.
 *
 * Respects `prefers-reduced-motion` — returns `false` always when motion is
 * reduced so no layout/paint happens for the animation.
 */
export function useFlashOnChange<T>(value: T): boolean {
  const prevRef = useRef<T>(value);
  const [flashing, setFlashing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Respect prefers-reduced-motion at effect time
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) return;

    // Skip the initial mount — only fire on subsequent changes
    if (Object.is(prevRef.current, value)) return;
    prevRef.current = value;

    // Cancel any in-flight timer before starting a new one
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    setFlashing(true);
    timerRef.current = setTimeout(() => {
      setFlashing(false);
      timerRef.current = null;
    }, 200);
  }, [value]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  return flashing;
}
