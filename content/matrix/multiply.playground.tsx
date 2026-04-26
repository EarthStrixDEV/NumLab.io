import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import Matrix from '@numlab/viz/Matrix';
import MatrixDisplay from '@numlab/viz/MatrixDisplay';

type MatrixState = {
  A: number[][];
  B: number[][];
};

type MatrixResult = {
  C: number[][];
  determinantA: number;
  determinantB: number;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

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

function det2x2(M: number[][]): number {
  return M[0][0] * M[1][1] - M[0][1] * M[1][0];
}

function fmt(n: number): string {
  if (!isFinite(n)) return String(n);
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1000 || (abs < 0.001 && abs > 0)) return n.toPrecision(3);
  const s = n.toFixed(2);
  return s.replace(/\.?0+$/, '');
}

function randomMatrix(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Math.floor(Math.random() * 11) - 5)
  );
}

function zeroMatrix(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () => new Array(cols).fill(0));
}

// ─── Dot product hint ─────────────────────────────────────────────────────────

function DotProductHint({
  A,
  B,
  C,
  hovered,
}: {
  A: number[][];
  B: number[][];
  C: number[][];
  hovered: { r: number; c: number } | null;
}) {
  if (!hovered) {
    return (
      <p className="dot-hint dot-hint-placeholder">
        hover an output cell to see the dot product
      </p>
    );
  }

  const { r, c } = hovered;
  const result = C[r]?.[c];
  if (result === undefined) return null;

  const inner = B.length;

  // Build colored terms
  const terms = Array.from({ length: inner }, (_, k) => ({
    a: A[r][k],
    b: B[k][c],
    product: A[r][k] * B[k][c],
  }));

  return (
    <p className="dot-hint dot-hint-active" aria-live="polite">
      <span className="dot-hint-label">
        C[{r}][{c}] =&nbsp;
      </span>
      {terms.map((t, k) => (
        <React.Fragment key={k}>
          <span className="dot-hint-a">{fmt(t.a)}</span>
          <span className="dot-hint-op">&times;</span>
          <span className="dot-hint-b">{fmt(t.b)}</span>
          {k < terms.length - 1 && <span className="dot-hint-op"> + </span>}
        </React.Fragment>
      ))}
      <span className="dot-hint-op"> = </span>
      <span className="dot-hint-result">{fmt(result)}</span>
    </p>
  );
}

// ─── Matrix action bar ────────────────────────────────────────────────────────

function MatrixActionBar({
  label,
  rows,
  cols,
  onClear,
  onRandom,
}: {
  label: string;
  rows: number;
  cols: number;
  onClear: () => void;
  onRandom: () => void;
}) {
  return (
    <div className="matrix-action-bar" aria-label={`matrix ${label} actions`}>
      <button
        type="button"
        className="matrix-action-btn"
        onClick={onClear}
        aria-label={`clear matrix ${label}`}
      >
        <svg width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
        </svg>
        clear
      </button>
      <button
        type="button"
        className="matrix-action-btn"
        onClick={onRandom}
        aria-label={`fill matrix ${label} with random values`}
      >
        <svg width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
        random
      </button>
    </div>
  );
}

// ─── Render component ─────────────────────────────────────────────────────────

function MatrixMultiplyRender({
  state,
  result,
  setState,
  hovered,
  setHovered,
}: {
  state: MatrixState;
  result: MatrixResult;
  setState: (s: MatrixState | ((p: MatrixState) => MatrixState)) => void;
  hovered: unknown;
  setHovered: (v: unknown) => void;
}) {
  const hoveredCell = hovered as { r: number; c: number } | null;

  const rows = state.A.length;
  const cols = state.B[0]?.length ?? 2;
  const inner = state.B.length;

  return (
    <div className="matrix-multiply-layout">
      {/* ── Matrix A ───────────────────────────────────── */}
      <div className="matrix-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · matrix A
        </div>
        <MatrixActionBar
          label="A"
          rows={rows}
          cols={inner}
          onClear={() => setState((prev) => ({ ...prev, A: zeroMatrix(rows, inner) }))}
          onRandom={() => setState((prev) => ({ ...prev, A: randomMatrix(rows, inner) }))}
        />
        <Matrix
          label="A"
          value={state.A}
          onChange={(newA) => setState((prev) => ({ ...prev, A: newA }))}
          highlightRow={hoveredCell?.r}
          tint="i"
        />
      </div>

      <div className="matrix-op" aria-hidden="true">&times;</div>

      {/* ── Matrix B ───────────────────────────────────── */}
      <div className="matrix-zone">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · matrix B
        </div>
        <MatrixActionBar
          label="B"
          rows={inner}
          cols={cols}
          onClear={() => setState((prev) => ({ ...prev, B: zeroMatrix(inner, cols) }))}
          onRandom={() => setState((prev) => ({ ...prev, B: randomMatrix(inner, cols) }))}
        />
        <Matrix
          label="B"
          value={state.B}
          onChange={(newB) => setState((prev) => ({ ...prev, B: newB }))}
          highlightCol={hoveredCell?.c}
          tint="j"
        />
      </div>

      <div className="matrix-op" aria-hidden="true">=</div>

      {/* ── Matrix C (output) ───────────────────────────── */}
      <div className="matrix-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · A &times; B
        </div>
        {/* Spacer to align with action bars */}
        <div className="matrix-action-bar-spacer" aria-hidden="true" />
        <MatrixDisplay
          label="A×B"
          value={result.C}
          highlighted={hoveredCell ?? undefined}
          onHoverCell={setHovered as (v: { r: number; c: number } | null) => void}
        />
      </div>

      {/* ── Dot product hint (full width) ──────────────── */}
      <div className="matrix-dot-hint-row">
        <DotProductHint
          A={state.A}
          B={state.B}
          C={result.C}
          hovered={hoveredCell}
        />
      </div>

      {/* ── Stats ──────────────────────────────────────── */}
      <div className="matrix-stats">
        <div className="stat-row">
          <span className="stat-label">det(A)</span>
          <span className="stat-val">{result.determinantA.toFixed(2)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">det(B)</span>
          <span className="stat-val">{result.determinantB.toFixed(2)}</span>
        </div>
        <div className="stat-row">
          <span className="stat-label">det(A&times;B)</span>
          <span className="stat-val">
            {(result.determinantA * result.determinantB).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default definePlayground<MatrixState, MatrixResult>({
  slug: 'matrix/multiply',
  title: 'Matrix Multiplication',
  tagline: 'Edit A and B. Watch A×B compute, cell by cell.',
  domain: 'math',
  tags: ['linear-algebra', 'matrix'],
  featured: true,

  initialState: {
    A: [
      [1, 2],
      [3, 4],
    ],
    B: [
      [5, 6],
      [7, 8],
    ],
  },

  stateSchema: z.object({
    A: z.array(z.array(z.number()).length(2)).length(2),
    B: z.array(z.array(z.number()).length(2)).length(2),
  }),

  compute: ({ A, B }): MatrixResult => {
    const C = multiplyMatrices(A, B);
    const determinantA = det2x2(A);
    const determinantB = det2x2(B);
    return { C, determinantA, determinantB };
  },

  render: (ctx) =>
    React.createElement(MatrixMultiplyRender, ctx as Parameters<typeof MatrixMultiplyRender>[0]),

  howToPlay: {
    intro: 'Matrix multiplication combines rows of A with columns of B. Each output cell is a single dot product.',
    steps: [
      {
        action: 'Type values into matrix A or B',
        effect: 'The output matrix C updates instantly',
        icon: 'type',
      },
      {
        action: 'Hover over any cell in the C matrix',
        effect: 'The contributing row and column highlight, and the dot product formula appears below',
        icon: 'hover',
      },
      {
        action: 'Click "random" to fill A or B with new values',
        effect: 'A new multiplication runs and det(A×B) updates',
        icon: 'click',
      },
      {
        action: 'Click "clear" to reset a matrix to zeros',
        effect: 'The output collapses — a zero row or column propagates through the product',
        icon: 'click',
      },
    ],
    notice: [
      'Notice that det(A×B) always equals det(A) × det(B)',
      'When either matrix has det = 0, the product also has det = 0',
    ],
  },

  presets: [
    {
      label: 'Identity × Identity',
      description: 'Multiplying by identity leaves everything unchanged',
      state: {
        A: [[1, 0], [0, 1]],
        B: [[1, 0], [0, 1]],
      },
    },
    {
      label: 'Rotation × Scale',
      description: 'Rotate 90° then scale by 2',
      state: {
        A: [[0, -1], [1, 0]],
        B: [[2, 0], [0, 2]],
      },
    },
    {
      label: 'Zero matrix',
      description: 'One zero matrix collapses the entire product',
      state: {
        A: [[1, 2], [3, 4]],
        B: [[0, 0], [0, 0]],
      },
    },
    {
      label: 'Reflection × Reflection',
      description: 'Two reflections compose back to identity',
      state: {
        A: [[-1, 0], [0, 1]],
        B: [[-1, 0], [0, 1]],
      },
    },
  ],

  explain: [
    'Multiplying an m×n matrix A by an n×p matrix B produces an m×p matrix C. ',
    'For this to be valid, the number of columns in A must equal the number of rows in B. ',
    'Each cell C[i][j] is computed as the dot product of row i from A and column j from B: ',
    'sum over k of A[i][k] × B[k][j].',
    '\n\n',
    'The determinant of the product det(A×B) equals det(A) × det(B). ',
    'This multiplicative property means that if either input matrix is singular (det = 0), ',
    'the product is also singular — it collapses space rather than transforms it.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'A = np.array([[1, 2], [3, 4]])',
      'B = np.array([[5, 6], [7, 8]])',
      '',
      'C = A @ B',
      'print(C)',
      '# [[ 19  22]',
      '#  [ 43  50]]',
      '',
      'print(np.linalg.det(A))  # -2.0',
      'print(np.linalg.det(B))  # -2.0',
      'print(np.linalg.det(C))  # 4.0  (det(A) * det(B))',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt:
        'If A is a 3×2 matrix and B is a 2×4 matrix, what is the shape of A×B?',
      options: ['3×4', '2×2', '4×3', 'The multiplication is undefined'],
      correct: 0,
    },
    {
      prompt: 'Which condition must hold for A×B to be defined?',
      options: [
        'The number of columns in A must equal the number of rows in B',
        'A and B must be square matrices of the same size',
        'The number of rows in A must equal the number of rows in B',
        'Both matrices must have the same number of columns',
      ],
      correct: 0,
    },
  ],
});
