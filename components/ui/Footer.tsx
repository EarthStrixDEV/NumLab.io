'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n/useT';

export function Footer() {
  const { t } = useT();

  return (
    <footer className="footer">
      <div>{t('footer.license')}</div>
      <div className="foot-links">
        <Link href="/">{t('footer.home')}</Link>
        <a href="https://github.com/numlab-io" target="_blank" rel="noreferrer">
          {t('footer.github')}
        </a>
        <Link href="/about">{t('footer.contribute')}</Link>
        <Link href="/about">{t('footer.license_link')}</Link>
        <a href="/rss.xml">{t('footer.rss')}</a>
      </div>
    </footer>
  );
}
