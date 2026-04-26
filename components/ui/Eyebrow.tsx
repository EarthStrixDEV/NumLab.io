import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  dot?: boolean;
  className?: string;
};

export function Eyebrow({ children, dot, className }: Props) {
  if (dot) {
    return (
      <div className={cn('eyebrow eyebrow-dotted', className)}>
        <span className="pulse-dot" style={{ background: 'var(--sage)' }} />
        {children}
      </div>
    );
  }
  return <div className={cn('eyebrow', className)}>{children}</div>;
}
