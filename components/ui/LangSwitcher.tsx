'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/i18n/config';

type Props = {
  variant?: 'pill' | 'sticky';
};

export function LangSwitcher({ variant = 'pill' }: Props) {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const btnClass = variant === 'pill' ? 'lang-btn-pill' : 'lang-btn-sticky';

  return (
    <div className="lang-switcher" ref={ref}>
      <button
        className={btnClass}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Switch language"
        type="button"
      >
        {/* Globe icon */}
        <svg
          width={13}
          height={13}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx={12} cy={12} r={9} />
          <path d="M3 12h18M12 3c-4 3-4 15 0 18M12 3c4 3 4 15 0 18" />
        </svg>
        <span>{locale.toUpperCase()}</span>
        {/* Chevron */}
        <svg
          width={10}
          height={10}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease',
          }}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className="lang-dropdown"
          role="listbox"
          aria-label="Language options"
        >
          {LOCALES.map((l) => (
            <button
              key={l}
              className="lang-option"
              role="option"
              aria-selected={l === locale}
              data-active={l === locale ? 'true' : 'false'}
              onClick={() => {
                setLocale(l as Locale);
                setOpen(false);
              }}
              type="button"
            >
              <span>{LOCALE_LABELS[l as Locale]}</span>
              {l === locale && (
                <svg
                  className="lang-option-check"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
