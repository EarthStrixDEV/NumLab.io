import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/lib/theme/ThemeProvider';
import './globals.css';
import '@/components/ui/theme-toggle.css';
import '@/components/ui/button.css';
import '@/components/ui/nav.css';
import '@/components/ui/footer.css';
import '@/components/ui/chip.css';
import '@/components/ui/state-chip.css';
import '@/components/ui/drawer.css';
import '@/components/ui/card.css';
import '@/components/playground/playground.css';
import '@/components/playground/engineering-playgrounds.css';
import '@/components/playground/financial-playgrounds.css';
import '@/components/playground/algo-playgrounds.css';
import '@/components/viz/matrix.css';
import '@/components/viz/plane.css';
import '@/components/viz/neural.css';
import '@/components/viz/graph.css';
import '@/components/viz/sort-bars.css';
import '@/components/viz/function-plot.css';
import '@/components/viz/loss-surface.css';
import '@/components/viz/line-chart.css';
import '@/components/viz/stacked-bars.css';
import '@/components/viz/circuit-canvas.css';
import '@/components/viz/trajectory.css';
import '@/components/viz/scatter-canvas.css';
import '@/components/viz/histogram.css';
import '@/components/playground/ml-playgrounds.css';
import '@/components/playground/dl-playgrounds.css';
import '@/components/playground/how-to-play.css';
import '@/components/ui/interaction/hint.css';
import '@/components/ui/interaction/preset-picker.css';
import '@/components/ui/interaction/interaction.css';
import '@/components/ui/lang-switcher.css';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'NumLab.io — See it happen. Touch it. Understand.',
  description:
    'A library of interactive playgrounds for CS and math. Edit inputs, watch results update. No paths, no streaks, no logins.',
  openGraph: {
    title: 'NumLab.io',
    description: 'Thirty playgrounds. No lessons. No logins.',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        {/*
         * SSR-safe theme initialiser — runs synchronously before React hydrates
         * to prevent flash of wrong theme (FOUC).
         * Priority: localStorage → prefers-color-scheme → 'light'
         */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('numlab.theme');if(!t)t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <LocaleProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
