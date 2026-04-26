'use client';

import { useState, useMemo } from 'react';
import Matrix from '@numlab/viz/Matrix';
import MatrixDisplay from '@numlab/viz/MatrixDisplay';

function multiplyMatrices(A: number[][], B: number[][]): number[][] {
  const rows = A.length;
  const cols = B[0].length;
  const inner = B.length;
  const C: number[][] = Array.from({ length: rows }, () =>
    new Array(cols).fill(0)
  );
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      let sum = 0;
      for (let k = 0; k < inner; k++) {
        sum += A[i][k] * B[k][j];
      }
      C[i][j] = sum;
    }
  }
  return C;
}

export function HeroDemo() {
  const [A, setA] = useState<number[][]>([
    [1, 2],
    [3, 4],
  ]);
  const [B, setB] = useState<number[][]>([
    [5, 6],
    [7, 8],
  ]);
  const [hovered, setHovered] = useState<{ r: number; c: number } | null>(null);

  const C = useMemo(() => multiplyMatrices(A, B), [A, B]);

  return (
    <div className="hero-stage" aria-label="live matrix multiplication demo">
      <span className="stage-label">live_demo &middot; matrix_multiply.playground.ts</span>
      <div className="stage-tabs" role="tablist" aria-label="playground examples">
        <button type="button" className="stage-tab active" role="tab" aria-selected="true">
          matrix
        </button>
        <button type="button" className="stage-tab" role="tab" aria-selected="false">
          sort
        </button>
        <button type="button" className="stage-tab" role="tab" aria-selected="false">
          neural
        </button>
      </div>

      <div className="demo-stage">
        <div className="hero-matrix-grid">
          <Matrix
            label="A"
            value={A}
            onChange={setA}
            highlightRow={hovered?.r}
            tint="i"
          />
          <span className="hero-matrix-op" aria-hidden="true">&times;</span>
          <Matrix
            label="B"
            value={B}
            onChange={setB}
            highlightCol={hovered?.c}
            tint="j"
          />
          <span className="hero-matrix-op" aria-hidden="true">=</span>
          <MatrixDisplay
            label="A&times;B"
            value={C}
            highlighted={hovered ?? undefined}
            onHoverCell={setHovered}
          />
        </div>

        {hovered !== null && (
          <div className="dotprod-hint" aria-live="polite" aria-label="dot product computation">
            {`C[${hovered.r}][${hovered.c}]`} = {A[hovered.r]
              .map((a, k) => (
                <span key={k}>
                  <span style={{ color: 'var(--peach)' }}>{a}</span>
                  &times;
                  <span style={{ color: 'var(--sky)' }}>{B[k][hovered.c]}</span>
                  {k < A[hovered.r].length - 1 ? ' + ' : ''}
                </span>
              ))} = <strong>{C[hovered.r][hovered.c]}</strong>
          </div>
        )}
        {hovered === null && (
          <div className="dotprod-hint dim" aria-hidden="true">
            hover a result cell to see the dot product
          </div>
        )}
      </div>

      <style>{`
        .hero-stage {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          padding: 40px;
          box-shadow: var(--shadow);
          position: relative;
          overflow: hidden;
          max-width: 960px;
        }
        .stage-label {
          position: absolute;
          top: 16px;
          left: 20px;
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-tertiary);
          letter-spacing: 0.05em;
        }
        .stage-label::before { content: '// '; }
        .stage-tabs {
          position: absolute;
          top: 16px;
          right: 20px;
          display: flex;
          gap: 4px;
          background: var(--surface-2);
          padding: 3px;
          border-radius: 999px;
        }
        .stage-tab {
          padding: 5px 11px;
          font-size: 11px;
          font-family: var(--font-mono);
          color: var(--text-tertiary);
          border-radius: 999px;
          transition: var(--transition);
          font-weight: 500;
          cursor: pointer;
        }
        .stage-tab.active {
          background: var(--surface);
          color: var(--text);
          box-shadow: var(--shadow-sm);
        }
        .demo-stage {
          margin-top: 36px;
        }
        .hero-matrix-grid {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 28px;
          flex-wrap: wrap;
          min-height: 220px;
        }
        .hero-matrix-op {
          font-size: 32px;
          color: var(--text-tertiary);
          font-weight: 300;
          font-family: var(--font-sans);
        }
        .dotprod-hint {
          margin-top: 20px;
          text-align: center;
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-secondary);
          min-height: 20px;
          transition: opacity var(--transition);
          font-variant-numeric: tabular-nums;
        }
        .dotprod-hint.dim { opacity: 0.4; }
      `}</style>
    </div>
  );
}
