import type { PlaygroundModule } from '@numlab/playground';
import { StaticTag } from '@numlab/ui/TagChip';
import type { ReactNode } from 'react';

type DomainColors = {
  dot: string;
  label: string;
};

const DOMAIN_COLORS: Record<string, DomainColors> = {
  math: { dot: 'var(--sky)', label: 'math' },
  algorithms: { dot: 'var(--peach)', label: 'algorithms' },
  ml: { dot: 'var(--lilac)', label: 'ml' },
  dl: { dot: 'var(--lilac)', label: 'dl' },
  engineering: { dot: 'var(--sage)', label: 'engineering' },
  financial: { dot: 'var(--gold)', label: 'financial' },
};

type Props = {
  playground: PlaygroundModule;
  stateChipSlot?: ReactNode;
  /** i18n overrides — supplied by PlaygroundShell after locale resolves */
  titleOverride?: string;
  taglineOverride?: string;
};

export function PlaygroundHeader({
  playground,
  stateChipSlot,
  titleOverride,
  taglineOverride,
}: Props) {
  const domain = DOMAIN_COLORS[playground.domain] ?? {
    dot: 'var(--text-tertiary)',
    label: playground.domain,
  };

  const title = titleOverride || playground.title;
  const tagline = taglineOverride || playground.tagline;

  return (
    <div className="pg-page-head">
      <div className="pg-page-head-left">
        <div className="pg-page-eyebrow">
          <span
            className="pg-domain-dot"
            style={{ background: domain.dot }}
            aria-hidden="true"
          />
          {domain.label}
        </div>
        <h1 className="pg-page-title">{title}</h1>
        <p className="pg-page-tagline">{tagline}</p>
        {playground.tags.length > 0 && (
          <div className="pg-page-tags" aria-label="tags">
            {playground.tags.map((t) => (
              <StaticTag key={t}>{t}</StaticTag>
            ))}
          </div>
        )}
      </div>
      {stateChipSlot && (
        <div className="pg-page-head-right">{stateChipSlot}</div>
      )}
    </div>
  );
}
