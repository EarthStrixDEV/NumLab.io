'use client';

import { useState } from 'react';

type Props = {
  modified: boolean;
  onCopyLink?: () => string;
};

export function StateChip({ modified, onCopyLink }: Props) {
  const [copied, setCopied] = useState(false);
  if (!modified) return null;

  const handleCopy = async () => {
    const url = onCopyLink ? onCopyLink() : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Silent — some browsers block clipboard API
    }
  };

  return (
    <button type="button" className={`state-chip${copied ? ' copied' : ''}`} onClick={handleCopy}>
      <span className="chip-dot state-dot" />
      {copied ? 'link copied' : 'modified'}
      {!copied && (
        <>
          <span className="sep">·</span>
          <span className="copy-label">
            copy link
            <svg width={10} height={10} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path d="M7 17L17 7M17 7H8M17 7V16" />
            </svg>
          </span>
        </>
      )}
    </button>
  );
}
