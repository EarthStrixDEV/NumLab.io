'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type HintPosition = 'top' | 'bottom' | 'left' | 'right';

type Props = {
  text: string;
  position?: HintPosition;
  /** When true the hint stays visible indefinitely. Default: false — fades after 4s or on parent interaction */
  persistent?: boolean;
};

/**
 * Small tooltip-style hint pill.
 *
 * Absolute-positioned relative to its nearest positioned ancestor.
 * The parent element needs `position: relative` for correct placement.
 *
 * Non-persistent hints auto-dismiss after 4 seconds or when the parent
 * is hovered/clicked for the first time.
 */
export function Hint({ text, position = 'top', persistent = false }: Props) {
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissedRef = useRef(false);

  useEffect(() => {
    if (persistent) return;

    // Auto-dismiss after 4s
    timerRef.current = setTimeout(() => {
      setVisible(false);
    }, 4000);

    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [persistent]);

  function dismiss() {
    if (persistent || dismissedRef.current) return;
    dismissedRef.current = true;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <span
      className={`hint hint--${position}`}
      role="tooltip"
      aria-label={text}
      onMouseEnter={dismiss}
      onPointerDown={dismiss}
    >
      {text}
      <span className="hint-arrow" aria-hidden="true" />
    </span>
  );
}
