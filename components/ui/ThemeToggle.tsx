'use client';

import { useTheme } from '@/lib/theme/ThemeProvider';
import { Sun, Moon } from 'lucide-react';

type Variant = 'pill' | 'sticky';

type Props = {
  variant?: Variant;
};

export function ThemeToggle({ variant = 'pill' }: Props) {
  const { theme, toggle } = useTheme();

  const isDark = theme === 'dark';
  const size = variant === 'sticky' ? 32 : 28;
  const iconSize = variant === 'sticky' ? 16 : 14;

  return (
    <button
      type="button"
      className={`theme-toggle theme-toggle--${variant}`}
      style={{ width: size, height: size }}
      onClick={toggle}
      aria-label="toggle theme"
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span
        className="theme-toggle__icon"
        aria-hidden="true"
        data-theme-is-dark={isDark}
      >
        {isDark ? (
          <Sun size={iconSize} strokeWidth={2} />
        ) : (
          <Moon size={iconSize} strokeWidth={2} />
        )}
      </span>
    </button>
  );
}
