import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@numlab/ui/Nav';
import { Footer } from '@numlab/ui/Footer';
import { PlaygroundCard } from '@numlab/ui/PlaygroundCard';
import { Eyebrow } from '@numlab/ui/Eyebrow';
import { listFeatured, listPlaygrounds } from '@/lib/registry';
import { HeroDemo } from './HeroDemo';
import ThumbMatrix from '@numlab/viz/thumbs/ThumbMatrix';
import ThumbBars from '@numlab/viz/thumbs/ThumbBars';
import ThumbPlane from '@numlab/viz/thumbs/ThumbPlane';

export const metadata: Metadata = {
  title: 'NumLab.io — See it happen. Touch it. Understand.',
  description:
    'Thirty interactive playgrounds for CS and math. Edit inputs, watch results update. No paths, no streaks, no logins.',
};

function domainThumb(domain: string, slug: string) {
  if (domain === 'math' && slug.includes('matrix')) {
    return <ThumbMatrix tone="j" />;
  }
  if (domain === 'algorithms') {
    return <ThumbBars />;
  }
  if (domain === 'math') {
    return <ThumbPlane />;
  }
  return <ThumbMatrix tone="j" />;
}

function domainTone(domain: string): 'sky' | 'peach' | 'sage' | 'lilac' | 'gold' {
  switch (domain) {
    case 'math': return 'sky';
    case 'algorithms': return 'peach';
    case 'ml': return 'lilac';
    case 'dl': return 'lilac';
    default: return 'sky';
  }
}

export default function HomePage() {
  const featured = listFeatured();
  const all = listPlaygrounds();
  // Fill up to 4 cards
  const cards = featured.length >= 4
    ? featured.slice(0, 4)
    : [...featured, ...all.filter((p) => !p.featured)].slice(0, 4);

  return (
    <>
      <Nav variant="floating" />

      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="home-hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="home-hero-inner">
          <div className="hero-head">
            <Eyebrow dot>
              thirty playgrounds &middot; no lessons &middot; no logins
            </Eyebrow>

            <h1 className="hero-title">
              See it happen.{' '}
              <span className="highlighter">Touch it.</span>{' '}
              Understand.
            </h1>

            <p className="hero-sub">
              NumLab is a library of interactive sandboxes for{' '}
              <code>mathematics</code> and <code>algorithms</code>.
              Edit an input, watch the result update — no reading required.
            </p>

            <div className="hero-actions">
              <Link href="/browse" className="btn btn-primary">
                browse playgrounds
                <svg
                  width={14}
                  height={14}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link href="/about" className="btn btn-ghost">
                how it works
              </Link>
            </div>
          </div>

          {/* Live demo stage */}
          <HeroDemo />
        </div>
      </section>

      {/* ─── Philosophy Strip ──────────────────────────────────────────────── */}
      <section className="home-philosophy" aria-label="design principles">
        <div className="home-philosophy-inner">
          <div className="phil-grid">
            <div className="phil-item">
              <h3>
                <span className="phil-num">01</span>
                No progression
              </h3>
              <p>
                Every playground is a standalone tool. There is no course to follow,
                no order to respect. Open what looks interesting.
              </p>
            </div>
            <div className="phil-item">
              <h3>
                <span className="phil-num">02</span>
                No reading
              </h3>
              <p>
                The visualization is the explanation. Touch the inputs first.
                Open the Explain drawer only if you want the words.
              </p>
            </div>
            <div className="phil-item">
              <h3>
                <span className="phil-num">03</span>
                No accounts
              </h3>
              <p>
                State lives in the URL. Share a link and anyone sees exactly
                what you configured — no sign-in, no sync, no database.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Popular playgrounds ───────────────────────────────────────────── */}
      <section className="home-popular" aria-labelledby="popular-heading">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">popular playgrounds</div>
            <h2 id="popular-heading">Start here</h2>
          </div>
          <Link href="/browse" className="section-see-all">
            view all
            <svg
              width={12}
              height={12}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        <div className="popular-grid">
          {cards.map((pg) => (
            <PlaygroundCard
              key={pg.slug}
              href={`/play/${pg.slug}`}
              title={pg.title}
              tagline={pg.tagline}
              tags={pg.tags}
              thumbTone={domainTone(pg.domain)}
              featured={pg.featured}
              thumb={domainThumb(pg.domain, pg.slug)}
            />
          ))}
        </div>
      </section>

      {/* ─── Manifesto ─────────────────────────────────────────────────────── */}
      <section className="home-manifesto" aria-label="what NumLab removed">
        <h2>
          Built by removing <em>the noise.</em>
        </h2>
        <div className="manifesto-grid" role="list">
          <div className="mani-cell no" role="listitem">
            <span className="mani-label no">removed</span>
            <span className="mani-text strike">Courses and lessons</span>
          </div>
          <div className="mani-cell yes" role="listitem">
            <span className="mani-label yes">in v2.0</span>
            <span className="mani-text">Standalone playgrounds — open any, in any order</span>
          </div>
          <div className="mani-cell no" role="listitem">
            <span className="mani-label no">removed</span>
            <span className="mani-text strike">Progress bars and checkmarks</span>
          </div>
          <div className="mani-cell yes" role="listitem">
            <span className="mani-label yes">in v2.0</span>
            <span className="mani-text">Live visualization — see the answer change as you type</span>
          </div>
          <div className="mani-cell no" role="listitem">
            <span className="mani-label no">removed</span>
            <span className="mani-text strike">Sign-up walls and logins</span>
          </div>
          <div className="mani-cell yes" role="listitem">
            <span className="mani-label yes">in v2.0</span>
            <span className="mani-text">URL-serialized state — share any configuration instantly</span>
          </div>
          <div className="mani-cell no" role="listitem">
            <span className="mani-label no">removed</span>
            <span className="mani-text strike">Gamification and streaks</span>
          </div>
          <div className="mani-cell yes" role="listitem">
            <span className="mani-label yes">in v2.0</span>
            <span className="mani-text">Pure exploration — intrinsic curiosity only</span>
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        .home-hero {
          padding: 120px 24px 80px;
          max-width: 1280px;
          margin: 0 auto;
          position: relative;
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          background-image:
            radial-gradient(circle at 20% 10%, var(--sky-bg) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, var(--peach-bg) 0%, transparent 45%);
          opacity: 0.5;
          pointer-events: none;
          z-index: -1;
        }
        .home-hero-inner {
          max-width: 1280px;
          margin: 0 auto;
        }
        .hero-head {
          max-width: 860px;
          margin-bottom: 48px;
        }
        .hero-title {
          font-size: clamp(48px, 7vw, 84px);
          font-weight: 700;
          line-height: 1.02;
          letter-spacing: -0.04em;
          margin-bottom: 24px;
          margin-top: 24px;
        }
        .hero-sub {
          font-size: 19px;
          line-height: 1.5;
          color: var(--text-secondary);
          max-width: 620px;
          margin-bottom: 36px;
        }
        .hero-sub code {
          font-family: var(--font-mono);
          font-size: 15px;
          background: var(--surface-2);
          padding: 2px 6px;
          border-radius: 4px;
          color: var(--text);
        }
        .hero-actions {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }

        /* Philosophy */
        .home-philosophy {
          max-width: 1280px;
          margin: 80px auto 0;
          padding: 0 24px;
        }
        .home-philosophy-inner {}
        .phil-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 48px;
          padding: 60px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
        .phil-item h3 {
          font-size: 17px;
          font-weight: 600;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .phil-num {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          font-weight: 500;
        }
        .phil-item p {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.55;
        }

        /* Popular */
        .home-popular {
          max-width: 1280px;
          margin: 80px auto 0;
          padding: 0 24px;
        }
        .home-section-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 32px;
        }
        .home-section-head h2 {
          font-size: clamp(28px, 3.5vw, 42px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin-top: 8px;
        }
        .section-see-all {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 6px;
          padding-bottom: 6px;
          transition: var(--transition);
        }
        .section-see-all:hover {
          color: var(--text);
          gap: 10px;
        }
        .popular-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        /* Manifesto */
        .home-manifesto {
          max-width: 900px;
          margin: 100px auto 0;
          padding: 0 24px;
          text-align: center;
        }
        .home-manifesto h2 {
          font-size: clamp(32px, 4.5vw, 52px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.08;
          margin-bottom: 24px;
        }
        .home-manifesto h2 em {
          font-style: italic;
          font-weight: 400;
          color: var(--text-secondary);
        }
        .manifesto-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2px;
          margin-top: 48px;
          text-align: left;
          background: var(--border);
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 1px solid var(--border);
        }
        .mani-cell {
          background: var(--surface);
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .mani-cell.no { background: var(--surface-2); }
        .mani-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          letter-spacing: 0.05em;
        }
        .mani-label.no { color: #c46464; }
        .mani-label.yes { color: var(--sage); }
        .mani-text {
          font-size: 15px;
          color: var(--text);
          font-weight: 500;
          line-height: 1.4;
        }
        .mani-text.strike {
          color: var(--text-tertiary);
          text-decoration: line-through;
          text-decoration-thickness: 1px;
          text-decoration-color: var(--text-tertiary);
        }

        @media (max-width: 900px) {
          .popular-grid { grid-template-columns: repeat(2, 1fr); }
          .phil-grid { grid-template-columns: 1fr; gap: 32px; padding: 40px 0; }
          .manifesto-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .popular-grid { grid-template-columns: 1fr; }
          .home-hero { padding-top: 80px; }
        }
      `}</style>
    </>
  );
}
