import Link from 'next/link';
import { Nav } from '@numlab/ui/Nav';
import { PlaygroundCard } from '@numlab/ui/PlaygroundCard';
import { listPlaygrounds } from '@/lib/registry';
import ThumbMatrix from '@numlab/viz/thumbs/ThumbMatrix';
import ThumbBars from '@numlab/viz/thumbs/ThumbBars';
import ThumbPlane from '@numlab/viz/thumbs/ThumbPlane';
import type { ReactNode } from 'react';

function getThumb(domain: string, slug: string): ReactNode {
  if (slug.includes('matrix')) return <ThumbMatrix tone="j" />;
  if (domain === 'algorithms') return <ThumbBars />;
  return <ThumbPlane />;
}

function getTone(domain: string): 'sky' | 'peach' | 'sage' | 'lilac' | 'gold' {
  switch (domain) {
    case 'math': return 'sky';
    case 'algorithms': return 'peach';
    case 'ml': return 'lilac';
    case 'dl': return 'lilac';
    default: return 'sky';
  }
}

export default function NotFound() {
  const all = listPlaygrounds();
  // Pick up to 3 playgrounds to suggest
  const suggestions = all.slice(0, 3);

  return (
    <>
      <Nav variant="floating" />

      <main className="notfound-main">
        <div className="notfound-msg">
          <div className="terminal-line">
            <span className="path">numlab.io</span>
            <span className="caret" aria-hidden="true" />
          </div>

          <h1 className="big" aria-label="404 not found">
            4<span className="dot" aria-hidden="true" />4
          </h1>

          <h2 className="notfound-headline">
            Page not found.
            <br />
            <em>But the math still works.</em>
          </h2>

          <p className="notfound-sub">
            That URL does not exist. It may have moved,
            or the slug was mistyped.
          </p>

          <div className="notfound-actions">
            <Link href="/" className="btn btn-primary">
              go home
            </Link>
            <Link href="/browse" className="btn btn-secondary">
              browse playgrounds
            </Link>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="notfound-suggestions">
            <p className="suggestions-label">while you are here, try one of these</p>
            <div className="suggestions-grid">
              {suggestions.map((pg) => (
                <PlaygroundCard
                  key={pg.slug}
                  href={`/play/${pg.slug}`}
                  title={pg.title}
                  tagline={pg.tagline}
                  tags={pg.tags}
                  thumbTone={getTone(pg.domain)}
                  featured={pg.featured}
                  thumb={getThumb(pg.domain, pg.slug)}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <style>{`
        .notfound-main {
          display: grid;
          grid-template-columns: 1fr 1fr;
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
          padding: 80px 24px 80px;
          gap: 64px;
          align-items: center;
          min-height: calc(100vh - 80px);
        }

        .notfound-msg {
          max-width: 480px;
        }

        .terminal-line {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-tertiary);
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .terminal-line::before {
          content: '$';
          color: var(--sage);
          font-weight: 600;
        }
        .terminal-line .path {
          color: var(--text);
          padding: 1px 6px;
          background: var(--surface-2);
          border-radius: 3px;
        }
        .terminal-line .caret {
          display: inline-block;
          width: 6px;
          height: 13px;
          background: var(--text);
          margin-left: 2px;
          animation: blink 1.1s step-end infinite;
        }
        @keyframes blink { 50% { opacity: 0; } }

        h1.big {
          font-size: clamp(80px, 14vw, 180px);
          font-weight: 700;
          letter-spacing: -0.05em;
          line-height: 0.9;
          margin-bottom: 4px;
          font-family: var(--font-mono);
          color: var(--text);
        }
        h1.big .dot {
          display: inline-block;
          width: 0.08em;
          height: 0.08em;
          background: var(--peach);
          border-radius: 50%;
          vertical-align: 0.12em;
          margin: 0 0.04em;
        }

        .notfound-headline {
          font-size: clamp(22px, 2.8vw, 32px);
          font-weight: 600;
          letter-spacing: -0.02em;
          line-height: 1.2;
          margin-top: 24px;
          margin-bottom: 16px;
        }
        .notfound-headline em {
          font-style: italic;
          font-weight: 400;
          color: var(--text-secondary);
        }

        .notfound-sub {
          font-size: 15px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 28px;
        }

        .notfound-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .notfound-suggestions {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .suggestions-label {
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-tertiary);
        }
        .suggestions-label::before { content: '// '; }
        .suggestions-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        @media (max-width: 900px) {
          .notfound-main {
            grid-template-columns: 1fr;
            padding-top: 60px;
            gap: 48px;
          }
        }
      `}</style>
    </>
  );
}
