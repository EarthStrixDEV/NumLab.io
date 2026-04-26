'use client';

import { useState, useEffect, useRef } from 'react';
import {
  MousePointer2,
  MousePointerClick,
  Target,
  Pencil,
  SlidersHorizontal,
  Eye,
  type LucideIcon,
} from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import type { HowToPlay, HowToPlayIcon } from '@numlab/playground';
import { useT } from '@/lib/i18n/useT';
import { usePlaygroundT } from '@/lib/i18n/usePlaygroundT';

// ─── Icon mapping ─────────────────────────────────────────────────────────────

const ICON_MAP: Record<HowToPlayIcon, LucideIcon> = {
  drag:    MousePointer2,
  click:   MousePointerClick,
  hover:   Target,
  type:    Pencil,
  slide:   SlidersHorizontal,
  observe: Eye,
};

// Subtle accent rotation by step index (sky / sage / peach)
const STEP_ICON_CLASSES = [
  'htp-icon--sky',
  'htp-icon--sage',
  'htp-icon--peach',
  'htp-icon--sky',
  'htp-icon--sage',
];

// ─── Props ───────────────────────────────────────────────────────────────────

type Props = {
  howToPlay: HowToPlay;
  slug: string;
};

// ─── Component ───────────────────────────────────────────────────────────────

export function HowToPlayDrawer({ howToPlay, slug }: Props) {
  const { t } = useT();
  const pgMeta = usePlaygroundT(slug);
  const storageKey = `numlab.guide-seen.${slug}`;

  // Determine first-visit state synchronously from localStorage.
  // We read once on mount; the Drawer itself controls open state after that.
  const [seen, setSeen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true; // SSR: treat as seen
    try {
      return localStorage.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  });

  // Pulse the drawer head on first visit until dismissed
  const [pulse, setPulse] = useState(!seen);
  const mountedRef = useRef(false);

  // On mount, persist "seen" once the component is actually rendered client-side.
  // We do NOT mark seen here — only when the user closes the drawer.
  useEffect(() => {
    mountedRef.current = true;
  }, []);

  function handleClose() {
    setSeen(true);
    setPulse(false);
    try {
      localStorage.setItem(storageKey, 'true');
    } catch {
      // Ignore storage errors (private browsing, quota)
    }
  }

  const meta = t('howToPlay.stepCount', { n: howToPlay.steps.length });

  return (
    <div
      className={`htp-wrapper${pulse ? ' htp-wrapper--pulse' : ''}`}
      data-seen={seen}
    >
      <Drawer
        label={t('howToPlay.label')}
        meta={meta}
        initialOpen={!seen}
        onClose={handleClose}
      >
        <div className="htp-body">
          {/* Intro paragraph — prefer i18n version, fallback to playground def */}
          {(pgMeta.intro || howToPlay.intro) && (
            <p className="htp-intro">{pgMeta.intro || howToPlay.intro}</p>
          )}

          {/* Steps — prefer translated steps from playground meta, fallback to config */}
          <ol className="htp-steps" aria-label="interaction steps">
            {howToPlay.steps.map((step, i) => {
              const IconComponent = step.icon ? ICON_MAP[step.icon] : null;
              const iconClass = STEP_ICON_CLASSES[i % STEP_ICON_CLASSES.length];
              const translatedStep = pgMeta.steps?.[i];
              const action = translatedStep?.action ?? step.action;
              const effect = translatedStep?.effect ?? step.effect;

              return (
                <li key={i} className="htp-step">
                  <span
                    className={`htp-step-icon ${iconClass}`}
                    aria-hidden="true"
                  >
                    {IconComponent ? (
                      <IconComponent width={13} height={13} strokeWidth={2} />
                    ) : (
                      /* Fallback: numbered dot */
                      <span className="htp-step-num">{i + 1}</span>
                    )}
                  </span>
                  <span className="htp-step-content">
                    <span className="htp-step-action">{action}</span>
                    <span className="htp-step-sep" aria-hidden="true"> — </span>
                    <span className="htp-step-effect">{effect}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          {/* Notice section — prefer translated notice, fallback to config */}
          {((pgMeta.notice ?? howToPlay.notice)?.length ?? 0) > 0 && (
            <div className="htp-notice">
              <p className="htp-notice-label">{t('howToPlay.notice')}</p>
              <ul className="htp-notice-list" aria-label="things to notice">
                {(pgMeta.notice ?? howToPlay.notice ?? []).map((item, i) => (
                  <li key={i} className="htp-notice-item">
                    <span className="htp-notice-dot" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Drawer>
    </div>
  );
}
