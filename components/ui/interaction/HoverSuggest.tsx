'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Hint, type HintPosition } from './Hint';

type Props = {
  children: ReactNode;
  /** Short hint text shown after delay. e.g. "drag me" / "click" */
  suggestion: string;
  position?: HintPosition;
  /** Milliseconds to wait after hover before showing hint. Default: 500 */
  delay?: number;
  /**
   * When provided, uses localStorage key `numlab.hover-dismissed.${dismissKey}`
   * so returning users aren't shown the hint again.
   */
  dismissKey?: string;
};

/**
 * Wraps children; shows a small suggestion hint after the user hovers for
 * `delay` ms without interacting.
 *
 * The hint fades after the user clicks/taps the child element, and optionally
 * persists the dismissal to localStorage via `dismissKey`.
 */
export function HoverSuggest({
  children,
  suggestion,
  position = 'bottom',
  delay = 500,
  dismissKey,
}: Props) {
  const storageKey = dismissKey
    ? `numlab.hover-dismissed.${dismissKey}`
    : null;

  // Check if this user already dismissed the hint
  const [dismissed, setDismissed] = useState(() => {
    if (!storageKey || typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });

  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function handleMouseEnter() {
    if (dismissed) return;
    clearTimer();
    timerRef.current = setTimeout(() => {
      setVisible(true);
    }, delay);
  }

  function handleMouseLeave() {
    clearTimer();
    setVisible(false);
  }

  function handleInteract() {
    clearTimer();
    setVisible(false);
    setDismissed(true);
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, 'true');
      } catch {
        // Ignore storage errors
      }
    }
  }

  useEffect(() => {
    return clearTimer;
  }, []);

  return (
    <span
      className="hover-suggest"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handleInteract}
      onClick={handleInteract}
      onTouchStart={handleInteract}
    >
      {children}
      {visible && !dismissed && (
        <Hint text={suggestion} position={position} persistent />
      )}
    </span>
  );
}
