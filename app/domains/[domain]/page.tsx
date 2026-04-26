import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@numlab/ui/Nav';
import { Footer } from '@numlab/ui/Footer';
import { Eyebrow } from '@numlab/ui/Eyebrow';
import { PlaygroundCard } from '@numlab/ui/PlaygroundCard';
import { listByDomain } from '@/lib/registry';
import type { Domain } from '@numlab/playground';
import ThumbMatrix from '@numlab/viz/thumbs/ThumbMatrix';
import ThumbBars from '@numlab/viz/thumbs/ThumbBars';
import ThumbPlane from '@numlab/viz/thumbs/ThumbPlane';
import ThumbNeural from '@numlab/viz/thumbs/ThumbNeural';
import type { ReactNode } from 'react';

type Props = {
  params: Promise<{ domain: string }>;
};

const VALID_DOMAINS: Domain[] = ['math', 'algorithms', 'ml', 'dl', 'engineering', 'financial'];

const DOMAIN_META: Record<
  Domain,
  {
    label: string;
    sub: string;
    accent: string;
    accentBg: string;
    description: string;
  }
> = {
  math: {
    label: 'Mathematics',
    sub: 'Explore linear algebra, transformations, and numerical methods through direct manipulation.',
    accent: 'var(--sky)',
    accentBg: 'var(--sky-bg)',
    description: 'Interactive mathematics playgrounds — matrices, vectors, transformations.',
  },
  algorithms: {
    label: 'Algorithms',
    sub: 'Step through classic algorithms one operation at a time. Watch them run, not just read about them.',
    accent: 'var(--peach)',
    accentBg: 'var(--peach-bg)',
    description: 'Interactive algorithm playgrounds — sorting, searching, graph traversal.',
  },
  ml: {
    label: 'Machine Learning',
    sub: 'Tune hyperparameters, watch gradient descent converge, and see how models generalize in real time.',
    accent: 'var(--lilac)',
    accentBg: 'var(--lilac-bg)',
    description: 'Interactive machine learning playgrounds — regression, classification, clustering.',
  },
  dl: {
    label: 'Deep Learning',
    sub: 'Build and train small neural networks in the browser. Observe how architecture choices affect output.',
    accent: 'var(--lilac)',
    accentBg: 'var(--lilac-bg)',
    description: 'Interactive deep learning playgrounds — neural nets, activations, backprop.',
  },
  engineering: {
    label: 'Engineering',
    sub: 'Circuits, mechanics, signals, control. See physics compute.',
    accent: 'var(--sage)',
    accentBg: 'var(--sage-bg)',
    description: 'Interactive engineering playgrounds — circuits, mechanics, signals, control systems.',
  },
  financial: {
    label: 'Financial',
    sub: 'Interest, risk, valuation. Money math made tactile.',
    accent: 'var(--gold)',
    accentBg: 'var(--gold-bg)',
    description: 'Interactive financial playgrounds — compound interest, portfolios, derivatives.',
  },
};

export async function generateStaticParams() {
  return VALID_DOMAINS.map((domain) => ({ domain }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { domain } = await params;
  if (!VALID_DOMAINS.includes(domain as Domain)) {
    return { title: 'Not Found — NumLab.io' };
  }
  const meta = DOMAIN_META[domain as Domain];
  return {
    title: `${meta.label} — NumLab.io`,
    description: meta.description,
  };
}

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
  if (domain === 'engineering') return <ThumbPlane />;
  if (domain === 'financial') return <ThumbMatrix tone="neutral" />;
  return <ThumbPlane />;
}

export default async function DomainPage({ params }: Props) {
  const { domain } = await params;

  if (!VALID_DOMAINS.includes(domain as Domain)) {
    notFound();
  }

  const d = domain as Domain;
  const meta = DOMAIN_META[d];
  const playgrounds = listByDomain(d);

  return (
    <>
      <Nav
        variant="sticky"
        breadcrumb={[
          { label: 'browse', href: '/browse' },
          { label: domain },
        ]}
      />

      {/* Domain hero */}
      <header className="domain-hero" style={{ '--accent': meta.accent, '--accent-bg': meta.accentBg } as React.CSSProperties}>
        <div className="domain-hero-inner">
          <Eyebrow>{`// ${domain} domain`}</Eyebrow>
          <h1 className="domain-h1" style={{ color: 'var(--text)' }}>
            {meta.label}
          </h1>
          <p className="domain-sub">{meta.sub}</p>
          <div className="domain-badge" aria-label={`${playgrounds.length} playgrounds`}>
            <span className="domain-badge-dot" style={{ background: meta.accent }} aria-hidden="true" />
            {playgrounds.length} playground{playgrounds.length !== 1 ? 's' : ''}
          </div>
        </div>
        <div className="domain-hero-bg" aria-hidden="true" />
      </header>

      {/* Grid */}
      <section
        className="domain-grid-section"
        aria-labelledby="domain-grid-heading"
      >
        <h2 id="domain-grid-heading" className="sr-only">
          {meta.label} playgrounds
        </h2>
        <div className="domain-grid">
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
          <p className="domain-empty">
            No playgrounds in this domain yet. Check back soon.
          </p>
        )}
      </section>

      <Footer />

      <style>{`
        .domain-hero {
          position: relative;
          overflow: hidden;
          padding: 64px 24px 48px;
          border-bottom: 1px solid var(--border);
        }
        .domain-hero-inner {
          max-width: 1400px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .domain-hero-bg {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 60% 40%, var(--accent-bg, var(--sky-bg)) 0%, transparent 60%);
          opacity: 0.6;
          z-index: 0;
        }
        .domain-h1 {
          font-size: clamp(40px, 6vw, 64px);
          font-weight: 700;
          letter-spacing: -0.035em;
          line-height: 1.02;
          margin: 0;
        }
        .domain-sub {
          font-size: 17px;
          color: var(--text-secondary);
          max-width: 560px;
          line-height: 1.55;
          margin: 0;
        }
        .domain-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 999px;
          padding: 5px 12px;
          width: fit-content;
          box-shadow: var(--shadow-sm);
        }
        .domain-badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }
        .domain-grid-section {
          max-width: 1400px;
          margin: 48px auto 0;
          padding: 0 24px;
        }
        .domain-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 16px;
        }
        .domain-empty {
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
