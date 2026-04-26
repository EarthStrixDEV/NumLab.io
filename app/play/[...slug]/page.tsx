import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Nav } from '@numlab/ui/Nav';
import { getPlayground, listAllSlugs } from '@/lib/registry';
import { PlaygroundClient } from './PlaygroundClient';

type Props = {
  params: Promise<{ slug: string[] }>;
};

export async function generateStaticParams() {
  return listAllSlugs().map((slug) => ({
    slug: slug.split('/'),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const slugStr = slug.join('/');
  const pg = getPlayground(slugStr);
  if (!pg) {
    return { title: 'Not Found — NumLab.io' };
  }
  return {
    title: `${pg.title} — NumLab.io`,
    description: pg.tagline,
    openGraph: {
      title: pg.title,
      description: pg.tagline,
    },
  };
}

export default async function PlaygroundPage({ params }: Props) {
  const { slug } = await params;
  const slugStr = slug.join('/');
  const pg = getPlayground(slugStr);

  if (!pg) {
    notFound();
  }

  const domainLabel =
    pg.domain === 'math' ? 'mathematics' :
    pg.domain === 'algorithms' ? 'algorithms' :
    pg.domain === 'ml' ? 'machine learning' :
    'deep learning';

  const domainHref = `/domains/${pg.domain}`;

  return (
    <>
      <Nav
        variant="sticky"
        breadcrumb={[
          { label: 'browse', href: '/browse' },
          { label: domainLabel, href: domainHref },
          { label: pg.title },
        ]}
      />
      <Suspense fallback={<div className="pg-loading" aria-label="loading playground" />}>
        <PlaygroundClient />
      </Suspense>

      <style>{`
        .pg-loading {
          height: 400px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          margin: 32px 24px;
          max-width: 1200px;
          margin-left: auto;
          margin-right: auto;
        }
      `}</style>
    </>
  );
}
