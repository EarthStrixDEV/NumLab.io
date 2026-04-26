import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { StaticTag } from './TagChip';

type DomainTone = 'sky' | 'peach' | 'sage' | 'lilac' | 'gold';

export type PlaygroundCardProps = {
  href: string;
  title: string;
  tagline: string;
  tags: string[];
  thumbTone: DomainTone;
  featured?: boolean;
  thumb: ReactNode;
};

export function PlaygroundCard({ href, title, tagline, tags, thumbTone, featured, thumb }: PlaygroundCardProps) {
  return (
    <Link href={href} className={cn('pg-card', featured && 'featured')}>
      <div className={cn('pg-thumb', `thumb-${thumbTone}`)}>
        <div className="pg-thumb-viz">{thumb}</div>
      </div>
      <div className="pg-body">
        <div className="pg-title">{title}</div>
        <div className="pg-tagline">{tagline}</div>
        {tags.length > 0 && (
          <div className="pg-card-tags">
            {tags.map((t) => (
              <StaticTag key={t}>{t}</StaticTag>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
