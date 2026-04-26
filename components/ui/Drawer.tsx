'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Props = {
  label: string;
  meta?: string;
  initialOpen?: boolean;
  /** Called when the drawer transitions from open → closed */
  onClose?: () => void;
  children: ReactNode;
};

export function Drawer({ label, meta, initialOpen = false, onClose, children }: Props) {
  const [open, setOpen] = useState(initialOpen);

  function handleToggle() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (!nextOpen) {
      onClose?.();
    }
  }

  return (
    <div className={cn('drawer', open && 'open')}>
      <button
        type="button"
        className="drawer-head"
        onClick={handleToggle}
        aria-expanded={open}
      >
        <svg
          className="drawer-chevron"
          width={16}
          height={16}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
        <span className="drawer-label">{label}</span>
        {meta && <span className="drawer-meta">{meta}</span>}
      </button>
      {open && <div className="drawer-body">{children}</div>}
    </div>
  );
}
