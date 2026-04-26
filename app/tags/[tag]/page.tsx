import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@numlab/ui/Nav';
import { Footer } from '@numlab/ui/Footer';
import { Eyebrow } from '@numlab/ui/Eyebrow';
import { PlaygroundCard } from '@numlab/ui/PlaygroundCard';
import { listByTag, listAllTags } from '@/lib/registry';
import ThumbMatrix from '@numlab/viz/thumbs/ThumbMatrix';
import ThumbBars from '@numlab/viz/thumbs/ThumbBars';
import ThumbPlane from '@numlab/viz/thumbs/ThumbPlane';
import ThumbNeural from '@numlab/viz/thumbs/ThumbNeural';
import type { ReactNode } from 'react';

type Props = {
  params: Promise<{ tag: string }>;
};

export async function generateStaticParams() {
  return listAllTags().map((tag) => ({ tag }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  return {
    title: `#${tag} — NumLab.io`,
    description: `NumLab playgrounds tagged with #${tag}.`,
  };
}

function getTone(domain: string): 'sky' | 'peach' | 'sage' | 'lilac' | 'gold' {
  switch (domain) {
    case 'math': return 'sky';
    case 'algorithms': return 'peach';
    case 'ml': return 'lilac';
    case 'dl': return 'lilac';
    default: return 'sky';
  }
}

function getThumb(domain: string, slug: string): ReactNode {
  if (slug.includes('matrix')) return <ThumbMatrix tone="j" />;
  if (domain === 'algorithms') return <ThumbBars />;
  if (slug.includes('neural') || domain === 'ml' || domain === 'dl') return <ThumbNeural />;
  return <ThumbPlane />;
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const allTags = listAllTags();

  if (!allTags.includes(tag)) {
    notFound();
  }

  const playgrounds = listByTag(tag);

  return (
    <>
      <Nav
        variant="sticky"
        breadcrumb={[
          { label: 'browse', href: '/browse' },
          { label: 'tags', href: '/browse' },
          { label: `#${tag}` },
        ]}
      />

      {/* Tag hero */}
      <header className="tag-hero">
        <Eyebrow>tag</Eyebrow>
        <h1 className="tag-h1">
          <span className="tag-hash" aria-hidden="true">#</span>
          {tag}
        </h1>
        <p className="tag-sub">
          {playgrounds.length} playground{playgrounds.length !== 1 ? 's' : ''} tagged{' '}
          <span className="tag-inline">#{tag}</span>
        </p>
      </header>

      {/* Grid */}
      <section
        className="tag-grid-section"
        aria-labelledby="tag-grid-heading"
      >
        <h2 id="tag-grid-heading" className="sr-only">
          Playgrounds tagged {tag}
        </h2>
        <div className="tag-grid">
          {playgrounds.map((pg) => (
            <PlaygroundCard
              key={pg.slug}
              href={`/play/${pg.slug}`}
              title={pg.title}
              tagline={pg.tagline}
              tags={pg.tags}
              thumbTone={getTone(pg.domain)}
              featured={pg.featured}
              thumb={getThumb(pg.domain, pg.slug)}
            />
          ))}
        </div>
        {playgrounds.length === 0 && (
          <p className="tag-empty">No playgrounds with this tag.</p>
        )}
      </section>

      <Footer />

      <style>{`
        .tag-hero {
          max-width: 1400px;
          margin: 0 auto;
          padding: 56px 24px 40px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .tag-h1 {
          font-family: var(--font-mono);
          font-size: clamp(36px, 5.5vw, 56px);
          font-weight: 600;
          letter-spacing: -0.025em;
          line-height: 1.05;
          color: var(--text);
        }
        .tag-hash {
          color: var(--text-tertiary);
          font-weight: 400;
        }
        .tag-sub {
          font-size: 15px;
          color: var(--text-secondary);
          line-height: 1.5;
        }
        .tag-inline {
          font-family: var(--font-mono);
          font-size: 13px;
          background: var(--surface-2);
          padding: 1px 6px;
          border-radius: 4px;
          color: var(--text);
          border: 1px solid var(--border);
        }
        .tag-grid-section {
          max-width: 1400px;
          margin: 8px auto 0;
          padding: 0 24px;
        }
        .tag-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 16px;
        }
        .tag-empty {
          font-size: 14px;
          color: var(--text-tertiary);
          padding: 48px 0;
        }
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0,0,0,0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </>
  );
}
