'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { LangSwitcher } from './LangSwitcher';
import { useT } from '@/lib/i18n/useT';

type Crumb = { label: string; href?: string };

type Props = {
  variant?: 'floating' | 'sticky';
  breadcrumb?: Crumb[];
  showSearch?: boolean;
};

export function Nav({ variant = 'floating', breadcrumb, showSearch }: Props) {
  const { t } = useT();

  if (variant === 'floating') {
    return (
      <nav className="nav-floating">
        <Brand />
        <div className="nav-links">
          <Link href="/browse">{t('nav.browse').toLowerCase()}</Link>
          <Link href="/about">{t('nav.about').toLowerCase()}</Link>
          <a href="https://github.com/numlab-io" target="_blank" rel="noreferrer">
            {t('nav.github').toLowerCase()}
          </a>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <LangSwitcher variant="pill" />
          <ThemeToggle variant="pill" />
          <Link href="/browse" className="nav-cta">
            {t('nav.start')}
            <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="nav-sticky">
      <div className="nav-inner">
        <Brand />
        {breadcrumb && breadcrumb.length > 0 && (
          <div className="nav-breadcrumb">
            {breadcrumb.map((crumb, i) => (
              <span key={i} className="flex items-center gap-2">
                <span className="sep">/</span>
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span className="current">{crumb.label}</span>
                )}
              </span>
            ))}
          </div>
        )}
        <div className="nav-spacer" />
        {showSearch && <NavSearch placeholder={t('nav.searchPlaceholder')} />}
        <LangSwitcher variant="sticky" />
        <ThemeToggle variant="sticky" />
      </div>
    </nav>
  );
}

function NavSearch({ placeholder }: { placeholder: string }) {
  const [value, setValue] = useState('');

  return (
    <div className="nav-search">
      <svg width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <circle cx={11} cy={11} r={7} />
        <path d="M21 21l-5-5" />
      </svg>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label={placeholder}
      />
      <span className="kbd">/ </span>
    </div>
  );
}
