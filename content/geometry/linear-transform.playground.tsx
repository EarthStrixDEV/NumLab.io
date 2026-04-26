import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import Plane from '@numlab/viz/Plane';
import MatrixDisplay from '@numlab/viz/MatrixDisplay';

type Vector2 = [number, number];

type TransformState = {
  iHat: Vector2;
  jHat: Vector2;
};

type TransformResult = {
  matrix: number[][];
  determinant: number;
  isOrthogonal: boolean;
  scaleI: number;
  scaleJ: number;
};

const vector2Schema = z.tuple([z.number(), z.number()]);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function dot(a: Vector2, b: Vector2): number {
  return a[0] * b[0] + a[1] * b[1];
}

function magnitude(v: Vector2): number {
  return Math.sqrt(v[0] * v[0] + v[1] * v[1]);
}

function fmt(n: number): string {
  if (!isFinite(n)) return String(n);
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1000 || (abs < 0.001 && abs > 0)) return n.toPrecision(3);
  const s = n.toFixed(2);
  return s.replace(/\.?0+$/, '');
}

// ─── Sample point panel ───────────────────────────────────────────────────────

const SAMPLE_V: Vector2 = [1, 1];

function SamplePointPanel({
  iHat,
  jHat,
}: {
  iHat: Vector2;
  jHat: Vector2;
}) {
  const vx = SAMPLE_V[0];
  const vy = SAMPLE_V[1];
  // Av = iHat * vx + jHat * vy
  const avx = iHat[0] * vx + jHat[0] * vy;
  const avy = iHat[1] * vx + jHat[1] * vy;

  return (
    <div className="transform-sample-panel">
      <div className="transform-sample-label">sample point</div>
      <div className="transform-sample-row">
        <span className="transform-sample-v">
          v = ({fmt(vx)}, {fmt(vy)})
        </span>
        <span className="transform-sample-arrow" aria-hidden="true">
          &rarr;
        </span>
        <span className="transform-sample-av">
          v&apos; = ({fmt(avx)}, {fmt(avy)})
        </span>
      </div>
      <div className="transform-sample-formula">
        v&apos; = {fmt(iHat[0])}&nbsp;&times;&nbsp;{fmt(vx)}
        &nbsp;+&nbsp;
        {fmt(jHat[0])}&nbsp;&times;&nbsp;{fmt(vy)}
        &nbsp;=&nbsp;{fmt(avx)},
        &nbsp;&nbsp;
        {fmt(iHat[1])}&nbsp;&times;&nbsp;{fmt(vx)}
        &nbsp;+&nbsp;
        {fmt(jHat[1])}&nbsp;&times;&nbsp;{fmt(vy)}
        &nbsp;=&nbsp;{fmt(avy)}
      </div>
    </div>
  );
}

// ─── Determinant panel ────────────────────────────────────────────────────────

function DetPanel({ determinant }: { determinant: number }) {
  const abs = Math.abs(determinant);
  const isZero = abs < 0.001;
  const isNeg = determinant < 0;

  let detClass = 'det-neutral';
  let note = '';

  if (isZero) {
    detClass = 'det-zero';
    note = 'det = 0 · collapsed to line or point';
  } else if (isNeg) {
    detClass = 'det-neg';
    note = 'det < 0 · orientation flipped';
  } else {
    detClass = 'det-pos';
    note = `areas scale by ${fmt(determinant)}x`;
  }

  return (
    <div className={`transform-det-panel ${detClass}`}>
      <span className="transform-det-value" aria-label={`determinant: ${fmt(determinant)}`}>
        det = {fmt(determinant)}
      </span>
      {note && (
        <span className="transform-det-note">{note}</span>
      )}
    </div>
  );
}

// ─── Render component ─────────────────────────────────────────────────────────

function LinearTransformRender({
  state,
  result,
  setState,
}: {
  state: TransformState;
  result: TransformResult;
  setState: (s: TransformState | ((p: TransformState) => TransformState)) => void;
}) {
  return (
    <div className="transform-layout">
      {/* ── Plane (input) ─────────────────────────── */}
      <div className="transform-plane">
        <div className="zone-label">
          <span className="zone-dot sky" />
          input · drag basis vectors
        </div>
        <Plane
          iHat={state.iHat}
          jHat={state.jHat}
          showTransformed
          showParallelogram
          showDeterminant
          samplePoint={SAMPLE_V}
          labels
          size={320}
          onChangeI={(v) => setState((prev) => ({ ...prev, iHat: v }))}
          onChangeJ={(v) => setState((prev) => ({ ...prev, jHat: v }))}
        />
      </div>

      {/* ── Sidebar (output) ──────────────────────── */}
      <div className="transform-sidebar">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · transformation matrix
        </div>

        <MatrixDisplay label="T" value={result.matrix} />

        <DetPanel determinant={result.determinant} />

        <SamplePointPanel iHat={state.iHat} jHat={state.jHat} />

        <div className="transform-stats">
          <div className="stat-row">
            <span className="stat-label">|i-hat|</span>
            <span className="stat-val">{result.scaleI.toFixed(3)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">|j-hat|</span>
            <span className="stat-val">{result.scaleJ.toFixed(3)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">orthogonal</span>
            <span className="stat-val">{result.isOrthogonal ? 'yes' : 'no'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default definePlayground<TransformState, TransformResult>({
  slug: 'geometry/linear-transform',
  title: 'Linear Transformation',
  tagline: 'Drag the basis vectors. Watch every point in the plane follow.',
  domain: 'math',
  tags: ['transformation', 'vector'],

  initialState: {
    iHat: [1, 0],
    jHat: [0, 1],
  },

  stateSchema: z.object({
    iHat: vector2Schema,
    jHat: vector2Schema,
  }),

  compute: ({ iHat, jHat }): TransformResult => {
    const matrix = [
      [iHat[0], jHat[0]],
      [iHat[1], jHat[1]],
    ];

    const determinant = iHat[0] * jHat[1] - iHat[1] * jHat[0];

    const dotProduct = dot(iHat, jHat);
    const scaleI = magnitude(iHat);
    const scaleJ = magnitude(jHat);
    const cosAngle =
      scaleI > 0 && scaleJ > 0 ? dotProduct / (scaleI * scaleJ) : 1;
    const isOrthogonal = Math.abs(cosAngle) < 1e-9;

    return { matrix, determinant, isOrthogonal, scaleI, scaleJ };
  },

  render: (ctx) =>
    React.createElement(
      LinearTransformRender,
      ctx as Parameters<typeof LinearTransformRender>[0]
    ),

  howToPlay: {
    intro: 'Drag the basis vectors i-hat and j-hat. Every point in the plane follows the same linear rules.',
    steps: [
      {
        action: 'Drag the i-hat arrow (red) to a new position',
        effect: 'The entire grid shears, and the matrix first column updates',
        icon: 'drag',
      },
      {
        action: 'Drag the j-hat arrow (blue) to a new position',
        effect: 'The grid shears along the other axis and the second column updates',
        icon: 'drag',
      },
      {
        action: 'Watch the parallelogram area and determinant panel',
        effect: 'The det value shows how much areas scale — negative means orientation flipped',
        icon: 'observe',
      },
      {
        action: 'Observe the sample point v = (1, 1) marker',
        effect: 'Its transformed position v\' is computed from the matrix in real time',
        icon: 'observe',
      },
    ],
    notice: [
      'When i-hat and j-hat overlap, det = 0 — the plane collapses to a line',
      'A rotation keeps both vectors at unit length and det = 1',
    ],
  },

  presets: [
    {
      label: 'Identity',
      description: 'No transformation',
      state: { iHat: [1, 0], jHat: [0, 1] },
    },
    {
      label: 'Rotation 90°',
      description: 'Pure rotation, det = 1, area unchanged',
      state: { iHat: [0, 1], jHat: [-1, 0] },
    },
    {
      label: 'Shear',
      description: 'Area unchanged, but shape distorts',
      state: { iHat: [1, 0], jHat: [1, 1] },
    },
    {
      label: 'Reflection',
      description: 'Horizontal flip, det = -1',
      state: { iHat: [-1, 0], jHat: [0, 1] },
    },
  ],

  explain: [
    'Every linear transformation of the 2D plane is completely determined by where it sends ',
    'the two standard basis vectors: i-hat (1, 0) and j-hat (0, 1). ',
    'Once you know where i-hat and j-hat land, you know where every other point goes, ',
    'because any vector is just a linear combination of the two basis vectors.',
    '\n\n',
    'The determinant of the transformation matrix tells you how areas scale under the transformation. ',
    'A determinant of 2 means areas double; a determinant of -1 means areas are preserved but orientation flips. ',
    'A determinant of 0 means the transformation is singular: it collapses the plane onto a line or a point, ',
    'losing all information in one direction.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      '# Basis vectors as columns of the transformation matrix',
      'i_hat = np.array([1, 0])',
      'j_hat = np.array([0, 1])',
      'T = np.column_stack([i_hat, j_hat])',
      '',
      '# Transform a point',
      'p = np.array([1, 1])',
      'p_transformed = T @ p',
      'print(p_transformed)  # [1, 1] (identity)',
      '',
      '# Determinant = area scaling factor',
      'print(np.linalg.det(T))  # 1.0',
      '',
      '# Try a rotation by 90 degrees',
      'T_rot = np.array([[0, -1], [1, 0]])',
      'print(np.linalg.det(T_rot))  # 1.0 (area preserved)',
    ].join('\n'),
  },
});
