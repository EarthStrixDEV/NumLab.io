'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type DomainDot = 'sky' | 'peach' | 'sage' | 'lilac' | 'gold';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  dot?: DomainDot;
  activeColor?: DomainDot;
  children: ReactNode;
};

export function TagChip({ active, dot, activeColor, children, className, ...rest }: Props) {
  return (
    <button
      type="button"
      className={cn('tag-chip', active && 'active', activeColor && `active-${activeColor}`, className)}
      data-active={active ? 'true' : undefined}
      {...rest}
    >
      {dot && <span className={`chip-dot dot-${dot}`} />}
      {children}
    </button>
  );
}

export function StaticTag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('static-tag', className)}>{children}</span>;
}
