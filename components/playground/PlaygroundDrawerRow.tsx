'use client';

import { Drawer } from '@numlab/ui/Drawer';
import { CodeCompanion } from './CodeCompanion';
import { CheckYourself } from './CheckYourself';
import { HowToPlayDrawer } from './HowToPlayDrawer';
import type { PlaygroundModule } from '@numlab/playground';
import { useT } from '@/lib/i18n/useT';

type Props = {
  playground: PlaygroundModule;
  /** Playground slug — forwarded to HowToPlayDrawer for localStorage key */
  slug: string;
};

export function PlaygroundDrawerRow({ playground, slug }: Props) {
  const { t } = useT();

  const hasGuide = Boolean(playground.howToPlay);
  const hasExplain = Boolean(playground.explain);
  const hasCode = Boolean(playground.codeCompanion);
  const hasCheck =
    Array.isArray(playground.checkYourself) &&
    playground.checkYourself.length > 0;

  if (!hasGuide && !hasExplain && !hasCode && !hasCheck) return null;

  const explainMeta = (() => {
    if (!playground.explain) return undefined;
    if (typeof playground.explain === 'string') {
      return `${playground.explain.length} chars`;
    }
    return undefined;
  })();

  const codeMeta = playground.codeCompanion
    ? `${playground.codeCompanion.language} · ${playground.codeCompanion.source.length} chars`
    : undefined;

  const checkMeta =
    hasCheck && playground.checkYourself
      ? `${playground.checkYourself.length} question${playground.checkYourself.length !== 1 ? 's' : ''}`
      : undefined;

  return (
    <div className="drawer-row">
      {/* How to play — always FIRST, most prominent */}
      {hasGuide && playground.howToPlay && (
        <HowToPlayDrawer howToPlay={playground.howToPlay} slug={slug} />
      )}

      {hasExplain && (
        <Drawer label={t('explain.label')} meta={explainMeta}>
          <div className="explain-prose">
            {typeof playground.explain === 'string' ? (
              playground.explain.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))
            ) : (
              playground.explain
            )}
          </div>
        </Drawer>
      )}
      {hasCode && playground.codeCompanion && (
        <Drawer label={t('tryInCode.label')} meta={codeMeta}>
          <CodeCompanion companion={playground.codeCompanion} />
        </Drawer>
      )}
      {hasCheck && playground.checkYourself && (
        <Drawer label={t('checkYourself.label')} meta={checkMeta}>
          <CheckYourself questions={playground.checkYourself} />
        </Drawer>
      )}
    </div>
  );
}
