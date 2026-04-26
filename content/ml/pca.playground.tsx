import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import PCAView from './pca-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type PCAPoint = { x: number; y: number };

export type PCAState = {
  points: PCAPoint[];
  preset: 'diagonal' | 'horizontal' | 'circular' | 'custom';
};

export type PCAResult = {
  pc1: [number, number];    // first principal component (unit vector)
  pc2: [number, number];    // second principal component (unit vector)
  eigenvalue1: number;      // variance explained by PC1
  eigenvalue2: number;      // variance explained by PC2
  varianceRatio1: number;   // explained variance ratio PC1
  varianceRatio2: number;   // explained variance ratio PC2
  mean: [number, number];   // data centroid
  projections: PCAPoint[];  // points projected onto PC1
};

// ─── Covariance matrix eigendecomposition for 2x2 ────────────────────────────

export function computePCA(points: PCAPoint[]): PCAResult {
  const n = points.length;
  if (n < 2) {
    return {
      pc1: [1, 0], pc2: [0, 1],
      eigenvalue1: 0, eigenvalue2: 0,
      varianceRatio1: 1, varianceRatio2: 0,
      mean: [5, 5], projections: [],
    };
  }

  // 1. Compute mean
  let mx = 0, my = 0;
  for (const p of points) { mx += p.x; my += p.y; }
  mx /= n; my /= n;

  // 2. Covariance matrix 2x2: [[cxx, cxy], [cxy, cyy]]
  let cxx = 0, cxy = 0, cyy = 0;
  for (const p of points) {
    const dx = p.x - mx;
    const dy = p.y - my;
    cxx += dx * dx;
    cxy += dx * dy;
    cyy += dy * dy;
  }
  cxx /= (n - 1);
  cxy /= (n - 1);
  cyy /= (n - 1);

  // 3. Eigenvalues of 2x2 symmetric matrix via characteristic polynomial
  // λ² - (cxx+cyy)λ + (cxx*cyy - cxy²) = 0
  const trace = cxx + cyy;
  const det = cxx * cyy - cxy * cxy;
  const disc = Math.max(0, (trace / 2) ** 2 - det);
  const sqrtDisc = Math.sqrt(disc);
  const lambda1 = trace / 2 + sqrtDisc;
  const lambda2 = trace / 2 - sqrtDisc;

  // 4. Eigenvectors
  let pc1: [number, number];
  let pc2: [number, number];

  if (Math.abs(cxy) < 1e-10) {
    // Already diagonal
    if (cxx >= cyy) {
      pc1 = [1, 0]; pc2 = [0, 1];
    } else {
      pc1 = [0, 1]; pc2 = [1, 0];
    }
  } else {
    // Eigenvector for lambda1
    const vx1 = lambda1 - cyy;
    const vy1 = cxy;
    const mag1 = Math.sqrt(vx1 * vx1 + vy1 * vy1) || 1;
    pc1 = [vx1 / mag1, vy1 / mag1];

    // PC2 is perpendicular to PC1
    pc2 = [-pc1[1], pc1[0]];
  }

  // 5. Project points onto PC1
  const projections = points.map((p) => {
    const dx = p.x - mx;
    const dy = p.y - my;
    const t = dx * pc1[0] + dy * pc1[1];
    return { x: mx + t * pc1[0], y: my + t * pc1[1] };
  });

  const totalVariance = lambda1 + lambda2;
  return {
    pc1,
    pc2,
    eigenvalue1: lambda1,
    eigenvalue2: Math.max(0, lambda2),
    varianceRatio1: totalVariance > 0 ? lambda1 / totalVariance : 1,
    varianceRatio2: totalVariance > 0 ? Math.max(0, lambda2) / totalVariance : 0,
    mean: [mx, my],
    projections,
  };
}

// ─── Preset generators ────────────────────────────────────────────────────────

export function makePreset(preset: PCAState['preset']): PCAPoint[] {
  let seed = 99;
  function rand(): number {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  }
  const n = 30;

  if (preset === 'diagonal') {
    return Array.from({ length: n }, () => {
      const t = rand() * 8 + 1;
      return { x: t + (rand() - 0.5) * 1.2, y: t + (rand() - 0.5) * 1.2 };
    });
  }
  if (preset === 'horizontal') {
    return Array.from({ length: n }, () => ({
      x: rand() * 8 + 1,
      y: 5 + (rand() - 0.5) * 1.5,
    }));
  }
  // circular
  return Array.from({ length: n }, () => {
    const angle = rand() * Math.PI * 2;
    const r = 2 + rand();
    return { x: 5 + Math.cos(angle) * r, y: 5 + Math.sin(angle) * r };
  });
}

const DEFAULT_POINTS = makePreset('diagonal');

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<PCAState, PCAResult>({
  slug: 'ml/pca',
  title: 'PCA Projection',
  tagline: 'Rotate the data cloud. Find the axis of most variance.',
  domain: 'ml',
  tags: ['dimensionality', 'variance'],
  featured: false,

  initialState: {
    points: DEFAULT_POINTS,
    preset: 'diagonal',
  },

  stateSchema: z.object({
    points: z.array(z.object({ x: z.number(), y: z.number() })),
    preset: z.enum(['diagonal', 'horizontal', 'circular', 'custom']),
  }),

  compute: (state): PCAResult => computePCA(state.points),

  render: (ctx) => <PCAView ctx={ctx} />,

  howToPlay: {
    intro: 'Drag points to reshape the data cloud. PCA finds the axis of maximum variance instantly.',
    steps: [
      {
        action: 'Drag a point to stretch the cloud diagonally',
        effect: 'PC1 arrow rotates to align with the new direction of most spread',
        icon: 'drag',
      },
      {
        action: 'Arrange points in a tight horizontal band',
        effect: 'PC1 points along x; explained variance ratio for PC1 rises toward 1',
        icon: 'drag',
      },
      {
        action: 'Arrange points in a circle',
        effect: 'No preferred axis — PC1 and PC2 explained variance ratios balance near 0.5',
        icon: 'drag',
      },
      {
        action: 'Observe the explained variance readout',
        effect: 'Shows what fraction of total variance each principal component captures',
        icon: 'observe',
      },
    ],
    notice: [
      'PC1 captures the most variance; PC2 is orthogonal to PC1 and captures the remainder.',
      'PCA is linear — it cannot detect curved or cluster structure in the data.',
    ],
  },

  presets: [
    {
      label: 'Elongated cloud',
      description: 'Strong diagonal trend — PC1 dominates with high explained variance.',
      state: { preset: 'diagonal', points: makePreset('diagonal') },
    },
    {
      label: 'Horizontal spread',
      description: 'Variance concentrated along x-axis — PC1 points horizontally.',
      state: { preset: 'horizontal', points: makePreset('horizontal') },
    },
    {
      label: 'Circular (no preferred axis)',
      description: 'Roughly equal variance in all directions — neither PC dominates.',
      state: { preset: 'circular', points: makePreset('circular') },
    },
  ],

  explain: [
    'Principal Component Analysis (PCA) finds the directions of maximum variance in data. ',
    'For 2D data, it computes the 2×2 covariance matrix C, then finds its eigenvectors. ',
    'The eigenvector with the largest eigenvalue (λ₁) is PC1 — the axis of most variance. ',
    'PC2 is perpendicular to PC1 and explains the remaining variance.',
    '\n\n',
    'Algebraically: C = (1/n−1) · Xᵀ X (for centered X). The eigendecomposition ',
    'C = VΛVᵀ gives principal components V and their explained variances Λ. ',
    'The explained variance ratio for PC1 is λ₁/(λ₁+λ₂). ',
    'If this ratio is close to 1, a single projection captures most information.',
    '\n\n',
    'PCA is linear — it cannot capture curved structures. Kernel PCA and t-SNE ',
    'are non-linear alternatives. The length of the principal component arrow is ',
    'proportional to the eigenvalue (variance in that direction).',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      'from sklearn.decomposition import PCA',
      '',
      '# Data: n_samples × 2 features',
      'X = np.random.randn(30, 2) @ [[2, 1], [0, 0.5]] + [5, 5]',
      '',
      'pca = PCA(n_components=2)',
      'pca.fit(X)',
      '',
      'print("PC1:", pca.components_[0])',
      'print("PC2:", pca.components_[1])',
      'print("Explained variance ratio:", pca.explained_variance_ratio_)',
      '',
      '# Project onto PC1',
      'X_centered = X - pca.mean_',
      'projections = X_centered @ pca.components_[0]  # 1D',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'PC1 (the first principal component) is the direction that:',
      options: [
        'Has the smallest eigenvalue',
        'Is closest to the x-axis',
        'Maximizes variance in the projected data',
        'Minimizes the sum of squared distances to the mean',
      ],
      correct: 2,
    },
    {
      prompt: 'If the explained variance ratio for PC1 is 0.97, what does this mean?',
      options: [
        '97% of data points can be correctly classified',
        '97% of total variance is captured by the first component alone',
        'The data has 97 samples',
        'The second component is 97× larger than the first',
      ],
      correct: 1,
    },
  ],
});
