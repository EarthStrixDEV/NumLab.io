import type { Metadata } from 'next';
import { Nav } from '@numlab/ui/Nav';
import { Footer } from '@numlab/ui/Footer';
import { Eyebrow } from '@numlab/ui/Eyebrow';

export const metadata: Metadata = {
  title: 'About — NumLab.io',
  description: 'What NumLab is, how it was designed, and how to contribute a playground.',
};

export default function AboutPage() {
  return (
    <>
      <Nav variant="sticky" breadcrumb={[{ label: 'about' }]} />

      <main className="about-main">
        {/* ── What NumLab is ─────────────────────────────────────────────── */}
        <section className="about-section" aria-labelledby="about-what">
          <Eyebrow>what numlab is</Eyebrow>
          <h1 id="about-what" className="about-h1">
            A library of interactive sandboxes.
          </h1>

          <div className="about-prose">
            <p>
              NumLab is a static, playground-first learning platform for computer science
              and mathematics. Every page is a self-contained interactive tool — you edit
              an input and watch the result update in real time, with no reading required.
              The visualization is the explanation.
            </p>
            <p>
              The platform targets thirty playgrounds across four domains: Mathematics,
              Algorithms, Machine Learning, and Deep Learning. There is no progression
              between playgrounds, no completion tracking, and no account required.
              Open any playground directly from the library and start interacting.
            </p>
            <p>
              State is serialized into the URL on every change. Copying the URL captures
              your exact configuration — matrix values, array state, trained weights.
              Share it and anyone else sees what you saw, instantly.
            </p>
          </div>
        </section>

        {/* ── Design principles ─────────────────────────────────────────── */}
        <section className="about-section" aria-labelledby="about-principles">
          <Eyebrow>design principles</Eyebrow>
          <h2 id="about-principles" className="about-h2">How it thinks.</h2>

          <div className="principles-grid">
            <div className="principle-item">
              <span className="principle-num">01</span>
              <div>
                <h3>Visualization primary</h3>
                <p>
                  The visual output is always visible and in the foreground.
                  Text drawers (Explain, Try in code) are collapsed by default.
                  You see the answer before you read about it.
                </p>
              </div>
            </div>
            <div className="principle-item">
              <span className="principle-num">02</span>
              <div>
                <h3>Quiet and warm</h3>
                <p>
                  The interface is calm and non-distracting. No confetti,
                  no congratulatory copy, no enthusiastic language.
                  The subject matter earns the attention — not the UI.
                </p>
              </div>
            </div>
            <div className="principle-item">
              <span className="principle-num">03</span>
              <div>
                <h3>Developer-native</h3>
                <p>
                  Typography is Inter and JetBrains Mono. Numbers and code
                  use monospace always. Zone labels follow the{' '}
                  <code>{'// comment · description'}</code> pattern.
                  The interface feels like a well-designed development tool.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Contribute ────────────────────────────────────────────────── */}
        <section className="about-section" aria-labelledby="about-contribute">
          <Eyebrow>contribute</Eyebrow>
          <h2 id="about-contribute" className="about-h2">Author a playground.</h2>

          <div className="about-prose">
            <p>
              Each playground is a single TypeScript file that exports a{' '}
              <code>definePlayground()</code> call. The file lives in{' '}
              <code>content/&lt;domain&gt;/&lt;slug&gt;.playground.tsx</code> and
              is automatically picked up by the registry.
            </p>
          </div>

          <div className="code-example">
            <div className="code-example-header">
              <span className="code-lang">typescript</span>
              <span className="code-meta">content/matrix/multiply.playground.tsx</span>
            </div>
            <pre className="code-block">{`import { definePlayground, z } from '@numlab/playground';

export default definePlayground({
  slug: 'matrix/multiply',
  title: 'Matrix Multiplication',
  tagline: 'Edit A and B. Watch A×B compute, cell by cell.',
  domain: 'math',         // 'math' | 'algorithms' | 'ml' | 'dl'
  tags: ['linear-algebra', 'matrix'],
  featured: true,

  initialState: { A: [[1,2],[3,4]], B: [[5,6],[7,8]] },
  stateSchema: z.object({ A: z.array(...), B: z.array(...) }),

  // PURE. Same state → same result. No side effects.
  compute: ({ A, B }) => ({ C: multiply(A, B) }),

  // React elements via createElement or JSX (rename to .tsx)
  render: ({ state, result, setState }) => (
    <div>...</div>
  ),

  // Optional drawers:
  explain: 'Two or three paragraphs max...',
  codeCompanion: { language: 'python', source: '...' },
  checkYourself: [{ prompt: '...', options: [...], correct: 0 }],
});`}</pre>
          </div>

          <div className="about-prose" style={{ marginTop: 24 }}>
            <p>
              The three contracts every playground must satisfy: <code>compute</code> must
              be a pure function (same state always produces the same result),{' '}
              <code>compute</code> must return in under 8ms for reasonable inputs, and
              the state must be JSON-serializable for URL sharing.
            </p>
            <p>
              For heavy computations (e.g. neural network training), use{' '}
              <code>step</code> instead of <code>compute</code>. The step runner calls{' '}
              <code>step.next()</code> on each <code>requestAnimationFrame</code> tick,
              keeping the UI responsive. The two patterns are mutually exclusive.
            </p>
            <p>
              View the full source and open issues at{' '}
              <a
                href="https://github.com/numlab-io"
                target="_blank"
                rel="noreferrer"
                className="about-link"
              >
                github.com/numlab-io
              </a>
              .
            </p>
          </div>
        </section>

        {/* ── License ───────────────────────────────────────────────────── */}
        <section className="about-section about-license" aria-labelledby="about-license">
          <h2 id="about-license" className="about-h2-sm">License</h2>
          <p className="about-license-text">
            Code is{' '}
            <a
              href="https://opensource.org/licenses/MIT"
              target="_blank"
              rel="noreferrer"
              className="about-link"
            >
              MIT
            </a>
            . Content (playground explanations, prose) is{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noreferrer"
              className="about-link"
            >
              CC BY-SA 4.0
            </a>
            .
          </p>
        </section>
      </main>

      <Footer />

      <style>{`
        .about-main {
          max-width: 800px;
          margin: 0 auto;
          padding: 48px 24px 100px;
          display: flex;
          flex-direction: column;
          gap: 80px;
        }
        .about-section {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .about-h1 {
          font-size: clamp(32px, 4.5vw, 48px);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.06;
        }
        .about-h2 {
          font-size: clamp(24px, 3vw, 36px);
          font-weight: 700;
          letter-spacing: -0.025em;
          line-height: 1.1;
        }
        .about-h2-sm {
          font-size: 20px;
          font-weight: 600;
          letter-spacing: -0.015em;
        }
        .about-prose {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-width: 680px;
        }
        .about-prose p {
          font-size: 15px;
          line-height: 1.7;
          color: var(--text-secondary);
        }
        .about-prose code {
          font-family: var(--font-mono);
          font-size: 13px;
          background: var(--surface-2);
          padding: 1px 5px;
          border-radius: 4px;
          color: var(--text);
        }
        .about-link {
          color: var(--sky);
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .about-link:hover {
          color: var(--text);
        }

        /* Principles grid */
        .principles-grid {
          display: flex;
          flex-direction: column;
          gap: 0;
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .principle-item {
          display: flex;
          gap: 20px;
          padding: 24px;
          border-bottom: 1px solid var(--border);
          background: var(--surface);
        }
        .principle-item:last-child {
          border-bottom: none;
        }
        .principle-num {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          font-weight: 500;
          white-space: nowrap;
          padding-top: 2px;
        }
        .principle-item h3 {
          font-size: 15px;
          font-weight: 600;
          margin-bottom: 6px;
        }
        .principle-item p {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.6;
        }
        .principle-item code {
          font-family: var(--font-mono);
          font-size: 12px;
          background: var(--surface-2);
          padding: 1px 5px;
          border-radius: 3px;
          color: var(--text);
        }

        /* Code example */
        .code-example {
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .code-example-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 20px;
          background: var(--surface-2);
          border-bottom: 1px solid var(--border);
        }
        .code-lang {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 600;
          color: var(--text-secondary);
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .code-meta {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
        }
        .code-block {
          margin: 0;
          padding: 20px 24px;
          font-family: var(--font-mono);
          font-size: 12.5px;
          line-height: 1.7;
          color: var(--text);
          background: var(--surface);
          overflow-x: auto;
          white-space: pre;
        }

        /* License */
        .about-license {
          padding-top: 32px;
          border-top: 1px solid var(--border);
        }
        .about-license-text {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.6;
        }
      `}</style>
    </>
  );
}
