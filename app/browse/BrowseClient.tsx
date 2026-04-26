'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  LayoutGrid,
  Sigma,
  Binary,
  BrainCircuit,
  Network,
  Zap,
  TrendingUp,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from 'lucide-react';
import { PlaygroundCard } from '@numlab/ui/PlaygroundCard';
import { TagChip } from '@numlab/ui/TagChip';
import type { Domain } from '@numlab/playground';
import ThumbMatrix from '@numlab/viz/thumbs/ThumbMatrix';
import ThumbBars from '@numlab/viz/thumbs/ThumbBars';
import ThumbPlane from '@numlab/viz/thumbs/ThumbPlane';
import ThumbNeural from '@numlab/viz/thumbs/ThumbNeural';
import type { ReactNode } from 'react';
import { useT } from '@/lib/i18n/useT';
import { usePlaygroundT } from '@/lib/i18n/usePlaygroundT';

export type PlaygroundCardData = {
  slug: string;
  title: string;
  tagline: string;
  domain: Domain;
  tags: string[];
  featured: boolean;
};

type Props = {
  playgrounds: PlaygroundCardData[];
  allTags: string[];
};

type DomainFilter = 'all' | Domain;
type SidebarMode = 'full' | 'icons';

const SIDEBAR_STORAGE_KEY = 'numlab.browse.sidebar';

// Domain labels are i18n-translated at render time via useT()
// This is the EN fallback used only for aria-label / title attributes before hydration
const DOMAIN_LABELS_EN: Record<DomainFilter, string> = {
  all: 'All',
  math: 'Math',
  algorithms: 'Algorithms',
  ml: 'ML',
  dl: 'DL',
  engineering: 'Engineering',
  financial: 'Financial',
};

const DOMAIN_ICONS: Record<DomainFilter, LucideIcon> = {
  all: LayoutGrid,
  math: Sigma,
  algorithms: Binary,
  ml: BrainCircuit,
  dl: Network,
  engineering: Zap,
  financial: TrendingUp,
};

const DOMAIN_DOTS: Record<string, string> = {
  math: 'sky',
  algorithms: 'peach',
  ml: 'lilac',
  dl: 'lilac',
  engineering: 'sage',
  financial: 'gold',
};

const DOMAIN_ORDER: DomainFilter[] = [
  'all',
  'math',
  'algorithms',
  'ml',
  'dl',
  'engineering',
  'financial',
];

function getTone(domain: string): 'sky' | 'peach' | 'sage' | 'lilac' | 'gold' {
  switch (domain) {
    case 'math': return 'sky';
    case 'algorithms': return 'peach';
    case 'ml': return 'lilac';
    case 'dl': return 'lilac';
    case 'engineering': return 'sage';
    case 'financial': return 'gold';
    default: return 'sky';
  }
}

function getThumb(domain: string, slug: string): ReactNode {
  if (slug.includes('matrix')) return <ThumbMatrix tone="j" />;
  if (domain === 'algorithms') return <ThumbBars />;
  if (slug.includes('neural') || domain === 'ml' || domain === 'dl') return <ThumbNeural />;
  if (domain === 'math') return <ThumbPlane />;
  if (domain === 'engineering') return <ThumbPlane />;
  if (domain === 'financial') return <ThumbMatrix tone="neutral" />;
  return <ThumbMatrix tone="j" />;
}

const TOP_TAG_COUNT = 6;

// Helper component that wraps a PlaygroundCard to inject i18n title/tagline
function LocalizedPlaygroundCard(props: {
  slug: string;
  tagline: string;
  title: string;
  tags: string[];
  thumbTone: 'sky' | 'peach' | 'sage' | 'lilac' | 'gold';
  featured: boolean;
  thumb: ReactNode;
}) {
  const meta = usePlaygroundT(props.slug);
  return (
    <PlaygroundCard
      href={`/play/${props.slug}`}
      title={meta.title || props.title}
      tagline={meta.tagline || props.tagline}
      tags={props.tags}
      thumbTone={props.thumbTone}
      featured={props.featured}
      thumb={props.thumb}
    />
  );
}

export function BrowseClient({ playgrounds, allTags }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useT();

  const initialDomain = (searchParams.get('d') as DomainFilter) ?? 'all';
  const initialTag = searchParams.get('t') ?? '';

  const [domain, setDomain] = useState<DomainFilter>(initialDomain);
  const [activeTag, setActiveTag] = useState<string>(initialTag);
  const [showAllTags, setShowAllTags] = useState(false);
  const [sort, setSort] = useState<'default' | 'az'>('default');

  // Sidebar collapse/expand — persisted in localStorage
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('full');
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === 'icons' || saved === 'full') setSidebarMode(saved);
    } catch {
      // localStorage unavailable — keep default
    }
  }, []);

  function toggleSidebar() {
    const next: SidebarMode = sidebarMode === 'full' ? 'icons' : 'full';
    setSidebarMode(next);
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }

  const topTags = allTags.slice(0, TOP_TAG_COUNT);
  const visibleTags = showAllTags ? allTags : topTags;
  const hiddenTagCount = allTags.length - TOP_TAG_COUNT;

  function updateFilter(newDomain: DomainFilter, newTag: string) {
    setDomain(newDomain);
    setActiveTag(newTag);
    const url = new URL(window.location.href);
    if (newDomain !== 'all') {
      url.searchParams.set('d', newDomain);
    } else {
      url.searchParams.delete('d');
    }
    if (newTag) {
      url.searchParams.set('t', newTag);
    } else {
      url.searchParams.delete('t');
    }
    router.replace(url.pathname + url.search, { scroll: false });
  }

  const filtered = useMemo((): PlaygroundCardData[] => {
    let list = playgrounds;
    if (domain !== 'all') list = list.filter((p) => p.domain === domain);
    if (activeTag) list = list.filter((p) => p.tags.includes(activeTag));
    if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [playgrounds, domain, activeTag, sort]);

  // Per-domain counts for sidebar badges (independent of current filter)
  const domainCounts = useMemo((): Record<DomainFilter, number> => {
    const counts: Record<DomainFilter, number> = {
      all: playgrounds.length,
      math: 0,
      algorithms: 0,
      ml: 0,
      dl: 0,
      engineering: 0,
      financial: 0,
    };
    for (const p of playgrounds) {
      counts[p.domain as DomainFilter] = (counts[p.domain as DomainFilter] ?? 0) + 1;
    }
    return counts;
  }, [playgrounds]);

  const domainsToShow: Domain[] =
    domain === 'all'
      ? (['math', 'algorithms', 'ml', 'dl', 'engineering', 'financial'] as Domain[])
      : [domain as Domain];

  const ToggleIcon = sidebarMode === 'full' ? PanelLeftClose : PanelLeftOpen;

  return (
    <>
      <div className="browse-layout">
        {/* ── Left sidebar — domain filter ──────────────────────────── */}
        <aside
          className="browse-sidebar"
          data-mode={sidebarMode}
          aria-label="filter by domain"
        >
          <div className="sidebar-head">
            <span className="sidebar-eyebrow">domain</span>
          </div>

          <nav className="sidebar-nav" role="group" aria-label="domain filter">
            {DOMAIN_ORDER.map((d) => {
              const Icon = DOMAIN_ICONS[d];
              const isActive = domain === d;
              const tone = d === 'all' ? null : getTone(d);
              const count = domainCounts[d] ?? 0;
              return (
                <button
                  key={d}
                  type="button"
                  className={[
                    'sidebar-item',
                    isActive && 'active',
                    tone && `tone-${tone}`,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => updateFilter(d, activeTag)}
                  aria-pressed={isActive}
                  title={sidebarMode === 'icons' ? DOMAIN_LABELS_EN[d] : undefined}
                >
                  <Icon className="sidebar-icon" size={16} strokeWidth={2} aria-hidden="true" />
                  <span className="sidebar-label">
                    {d === 'all' ? t('browse.filters.domain') === 'domain' ? 'All' : t('browse.filters.domain') :
                     d === 'math' ? t('domains.math') :
                     d === 'algorithms' ? t('domains.algorithms') :
                     d === 'ml' ? t('domains.ml') :
                     d === 'dl' ? t('domains.dl') :
                     d === 'engineering' ? t('domains.engineering') :
                     t('domains.financial')}
                  </span>
                  <span className="sidebar-count" aria-hidden="true">{count}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            className="sidebar-toggle"
            onClick={toggleSidebar}
            aria-label={sidebarMode === 'full' ? 'collapse sidebar to icons' : 'expand sidebar with labels'}
            aria-expanded={sidebarMode === 'full'}
            title={sidebarMode === 'full' ? 'Collapse' : 'Expand'}
          >
            <ToggleIcon size={14} strokeWidth={2} aria-hidden="true" />
            <span className="sidebar-toggle-label">
              {sidebarMode === 'full' ? 'collapse' : ''}
            </span>
          </button>
        </aside>

        {/* ── Main content — tag filter + sections ──────────────────── */}
        <div className="browse-main">
          {/* Filter bar — tags + sort */}
          <div className="filter-bar" role="toolbar" aria-label="filter playgrounds">
            <div className="filter-section filter-tags">
              <span className="filter-label">{t('browse.filters.tag')}</span>
              <div className="filter-chips" role="group" aria-label="tag filter">
                {activeTag && (
                  <TagChip
                    active
                    onClick={() => updateFilter(domain, '')}
                    aria-pressed
                  >
                    {activeTag}
                    <span className="tag-clear" aria-hidden="true">&times;</span>
                  </TagChip>
                )}
                {visibleTags
                  .filter((t) => t !== activeTag)
                  .map((t) => (
                    <TagChip
                      key={t}
                      active={false}
                      onClick={() => updateFilter(domain, t)}
                      aria-pressed={false}
                    >
                      {t}
                    </TagChip>
                  ))}
                {!showAllTags && hiddenTagCount > 0 && (
                  <button
                    type="button"
                    className="tag-more-btn"
                    onClick={() => setShowAllTags(true)}
                    aria-label={t('browse.filters.moreTags', { n: hiddenTagCount })}
                  >
                    {t('browse.filters.moreTags', { n: hiddenTagCount })}
                  </button>
                )}
              </div>
            </div>

            <div className="filter-right">
              <label className="sort-label" htmlFor="sort-select">{t('browse.filters.sort')}</label>
              <select
                id="sort-select"
                className="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value as 'default' | 'az')}
                aria-label={t('browse.filters.sort')}
              >
                <option value="default">{t('browse.filters.sortDefault')}</option>
                <option value="az">{t('browse.filters.sortAZ')}</option>
              </select>
              <span className="result-count" aria-live="polite">
                {t('browse.filters.resultCount', {
                  n: filtered.length,
                  plural: filtered.length !== 1 ? 's' : '',
                })}
              </span>
            </div>
          </div>

          {/* Domain sections */}
          {domainsToShow.map((d) => {
            const sectionPlaygrounds = filtered.filter((p) => p.domain === d);
            if (sectionPlaygrounds.length === 0) return null;

            const sectionLabel =
              d === 'math' ? t('domains.math') :
              d === 'algorithms' ? t('domains.algorithms') :
              d === 'ml' ? t('domains.ml') :
              d === 'dl' ? t('domains.dl') :
              d === 'engineering' ? t('domains.engineering') :
              t('domains.financial');

            return (
              <section
                key={d}
                className="browse-section"
                aria-labelledby={`section-${d}`}
              >
                <div className="browse-section-head">
                  <span
                    className="browse-domain-dot"
                    style={{ background: `var(--${DOMAIN_DOTS[d] ?? 'sky'})` }}
                    aria-hidden="true"
                  />
                  <h2 id={`section-${d}`} className="browse-section-title">
                    {sectionLabel}
                  </h2>
                  <span className="browse-section-count">
                    {sectionPlaygrounds.length}
                  </span>
                </div>
                <div className="browse-grid">
                  {sectionPlaygrounds.map((pg) => (
                    <LocalizedPlaygroundCard
                      key={pg.slug}
                      slug={pg.slug}
                      title={pg.title}
                      tagline={pg.tagline}
                      tags={pg.tags}
                      thumbTone={getTone(pg.domain)}
                      featured={pg.featured}
                      thumb={getThumb(pg.domain, pg.slug)}
                    />
                  ))}
                </div>
              </section>
            );
          })}

          {filtered.length === 0 && (
            <div className="browse-empty" role="status">
              <p>{t('browse.filters.noResults')}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => updateFilter('all', '')}
              >
                {t('browse.filters.clearFilters')}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        /* ── Layout ─────────────────────────────────────── */
        .browse-layout {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          gap: 24px;
          align-items: flex-start;
        }
        .browse-main {
          flex: 1;
          min-width: 0;
          padding-bottom: 80px;
        }

        /* ── Sidebar ────────────────────────────────────── */
        .browse-sidebar {
          position: sticky;
          top: 72px;
          flex-shrink: 0;
          width: 208px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 20px 0;
          border-right: 1px solid var(--border);
          padding-right: 16px;
          max-height: calc(100vh - 80px);
          transition: width var(--duration-base) var(--ease-in-out);
        }
        .browse-sidebar[data-mode="icons"] {
          width: 64px;
          padding-right: 8px;
          align-items: stretch;
        }

        .sidebar-head {
          padding: 0 8px;
        }
        .sidebar-eyebrow {
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-tertiary);
        }
        .sidebar-eyebrow::before { content: '// '; }
        .browse-sidebar[data-mode="icons"] .sidebar-head {
          display: none;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--text-secondary);
          border-radius: var(--radius-sm);
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
          text-align: left;
          position: relative;
        }
        .sidebar-item:hover {
          background: var(--surface-2);
          color: var(--text);
        }
        .sidebar-item.active {
          background: var(--surface-2);
          color: var(--text);
          border-color: var(--border);
        }
        .sidebar-item.active.tone-sky   { border-left: 2px solid var(--sky); }
        .sidebar-item.active.tone-peach { border-left: 2px solid var(--peach); }
        .sidebar-item.active.tone-sage  { border-left: 2px solid var(--sage); }
        .sidebar-item.active.tone-lilac { border-left: 2px solid var(--lilac); }
        .sidebar-item.active.tone-gold  { border-left: 2px solid var(--gold); }

        .sidebar-icon {
          flex-shrink: 0;
          opacity: 0.75;
          transition: opacity var(--duration-fast) var(--ease-out), color var(--duration-fast) var(--ease-out);
        }
        .sidebar-item:hover .sidebar-icon,
        .sidebar-item.active .sidebar-icon {
          opacity: 1;
        }
        .sidebar-item.active.tone-sky   .sidebar-icon { color: var(--sky); }
        .sidebar-item.active.tone-peach .sidebar-icon { color: var(--peach); }
        .sidebar-item.active.tone-sage  .sidebar-icon { color: var(--sage); }
        .sidebar-item.active.tone-lilac .sidebar-icon { color: var(--lilac); }
        .sidebar-item.active.tone-gold  .sidebar-icon { color: var(--gold); }

        .sidebar-label {
          flex: 1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-count {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-tertiary);
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 999px;
          padding: 1px 6px;
          min-width: 20px;
          text-align: center;
          font-variant-numeric: tabular-nums;
        }
        .sidebar-item.active .sidebar-count {
          color: var(--text-secondary);
          background: var(--surface);
        }

        /* Icon-only mode */
        .browse-sidebar[data-mode="icons"] .sidebar-item {
          justify-content: center;
          padding: 10px 0;
          gap: 0;
        }
        .browse-sidebar[data-mode="icons"] .sidebar-label {
          display: none;
        }
        .browse-sidebar[data-mode="icons"] .sidebar-count {
          position: absolute;
          top: 4px;
          right: 4px;
          font-size: 9px;
          padding: 0 4px;
          min-width: 16px;
          line-height: 1.4;
        }

        /* Toggle button */
        .sidebar-toggle {
          margin-top: auto;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          color: var(--text-tertiary);
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: 0.04em;
          background: transparent;
          border: 1px dashed var(--border-strong);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: var(--transition);
        }
        .sidebar-toggle:hover {
          color: var(--text);
          border-color: var(--text-tertiary);
          background: var(--surface-2);
        }
        .sidebar-toggle-label {
          white-space: nowrap;
        }
        .browse-sidebar[data-mode="icons"] .sidebar-toggle {
          padding: 10px 0;
          justify-content: center;
          gap: 0;
        }
        .browse-sidebar[data-mode="icons"] .sidebar-toggle-label {
          display: none;
        }

        /* ── Filter bar (tags + sort) ─────────────────── */
        .filter-bar {
          position: sticky;
          top: 57px;
          z-index: 80;
          background: var(--nav-bg-sticky);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 12px 0;
          display: flex;
          align-items: flex-start;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .filter-section {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .filter-tags {
          flex: 1;
        }
        .filter-label {
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-tertiary);
          white-space: nowrap;
        }
        .filter-chips {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
          align-items: center;
        }
        .tag-clear {
          font-size: 12px;
          opacity: 0.7;
          margin-left: 2px;
        }
        .tag-more-btn {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          padding: 4px 10px;
          border: 1px dashed var(--border-strong);
          border-radius: 999px;
          cursor: pointer;
          transition: var(--transition);
          background: transparent;
        }
        .tag-more-btn:hover {
          color: var(--text-secondary);
          border-color: var(--text-tertiary);
        }
        .filter-right {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: auto;
        }
        .sort-label {
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-tertiary);
        }
        .sort-select {
          font-family: var(--font-mono);
          font-size: 12px;
          padding: 5px 8px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text);
          cursor: pointer;
          outline: none;
        }
        .sort-select:focus {
          border-color: var(--sky);
        }
        .result-count {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }

        /* ── Section ────────────────────────────────────── */
        .browse-section {
          margin: 48px 0 0;
        }
        .browse-section-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }
        .browse-domain-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .browse-section-title {
          font-size: 22px;
          font-weight: 600;
          letter-spacing: -0.02em;
        }
        .browse-section-count {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: 999px;
          padding: 2px 8px;
        }
        .browse-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 16px;
        }

        .browse-empty {
          text-align: center;
          padding: 80px 24px;
          color: var(--text-secondary);
          font-size: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        /* ── Responsive — collapse sidebar to horizontal on narrow screens ── */
        @media (max-width: 800px) {
          .browse-layout {
            flex-direction: column;
            padding: 0 16px;
            gap: 0;
          }
          .browse-sidebar,
          .browse-sidebar[data-mode="icons"] {
            position: static;
            width: 100%;
            flex-direction: column;
            border-right: none;
            border-bottom: 1px solid var(--border);
            padding: 12px 0 16px;
            max-height: none;
          }
          .browse-sidebar .sidebar-head { display: block; }
          .browse-sidebar .sidebar-nav {
            flex-direction: row;
            overflow-x: auto;
            gap: 4px;
            padding-bottom: 4px;
          }
          .browse-sidebar .sidebar-item,
          .browse-sidebar[data-mode="icons"] .sidebar-item {
            flex-shrink: 0;
            flex-direction: row;
            justify-content: flex-start;
            padding: 8px 12px;
            gap: 8px;
          }
          .browse-sidebar[data-mode="icons"] .sidebar-label { display: inline; }
          .browse-sidebar[data-mode="icons"] .sidebar-count {
            position: static;
            font-size: 10px;
            padding: 1px 6px;
            min-width: 20px;
            line-height: 1.4;
          }
          .sidebar-toggle { display: none; }
          .filter-bar {
            position: static;
            padding: 12px 0;
          }
        }
      `}</style>
    </>
  );
}
