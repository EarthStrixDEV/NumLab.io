import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Nav } from '@numlab/ui/Nav';
import { Footer } from '@numlab/ui/Footer';
import { Eyebrow } from '@numlab/ui/Eyebrow';
import { listPlaygrounds, listAllTags } from '@/lib/registry';
import type { PlaygroundCardData } from './BrowseClient';
import { BrowseClient } from './BrowseClient';

export const metadata: Metadata = {
  title: 'Browse Playgrounds — NumLab.io',
  description:
    'All NumLab interactive playgrounds — Mathematics, Algorithms, ML, and Deep Learning.',
};

export default function BrowsePage() {
  const raw = listPlaygrounds();
  // Extract only serializable data — cannot pass Zod/function-bearing objects to client
  const playgrounds: PlaygroundCardData[] = raw.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    domain: p.domain,
    tags: p.tags,
    featured: p.featured ?? false,
  }));
  const allTags = listAllTags();
  const count = playgrounds.length;

  return (
    <>
      <Nav
        variant="sticky"
        breadcrumb={[{ label: 'browse' }]}
        showSearch
      />

      {/* Page header */}
      <header className="browse-page-head">
        <Eyebrow>the library</Eyebrow>
        <h1 className="browse-h1">
          All playgrounds
          <span className="browse-count">{count}</span>
        </h1>
        <p className="browse-sub">
          Open anything. No order required.
          Each sandbox is independent — pick one that looks interesting.
        </p>
      </header>

      <Suspense>
        <BrowseClient playgrounds={playgrounds} allTags={allTags} />
      </Suspense>

      <Footer />

      <style>{`
        .browse-page-head {
          max-width: 1400px;
          margin: 0 auto;
          padding: 48px 24px 24px;
        }
        .browse-h1 {
          font-size: clamp(36px, 5vw, 54px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.05;
          margin: 12px 0 14px;
          display: flex;
          align-items: baseline;
          gap: 12px;
        }
        .browse-count {
          font-family: var(--font-mono);
          font-size: 0.45em;
          font-weight: 500;
          color: var(--text-tertiary);
          position: relative;
          top: -0.1em;
        }
        .browse-sub {
          font-size: 16px;
          color: var(--text-secondary);
          max-width: 520px;
          line-height: 1.5;
        }
      `}</style>
    </>
  );
}
