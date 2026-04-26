'use client';

import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import { getPlayground } from '@/lib/registry';
import { PlaygroundShell } from '@/components/playground/PlaygroundShell';

export function PlaygroundClient() {
  const params = useParams<{ slug: string[] }>();
  const slugStr = Array.isArray(params.slug)
    ? params.slug.join('/')
    : params.slug ?? '';

  const pg = useMemo(() => getPlayground(slugStr), [slugStr]);

  if (!pg) {
    return (
      <div className="pg-not-found" role="alert">
        <p>Playground not found: <code>{slugStr}</code></p>
      </div>
    );
  }

  return <PlaygroundShell playground={pg} />;
}
