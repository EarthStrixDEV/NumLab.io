import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import KMeansView from './kmeans-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type KMeansPoint = { x: number; y: number; cluster: number };
export type Centroid = { x: number; y: number };

export type KMeansState = {
  points: KMeansPoint[];
  k: number;
  preset: 'blobs' | 'uniform' | 'rings';
  initStrategy: 'random' | 'kmeanspp';
};

export type KMeansResult = {
  centroids: Centroid[];
  points: KMeansPoint[];  // with updated cluster assignments
  inertia: number;
  step: number;
  phase: 'assign' | 'update' | 'done';
  changed: boolean;
};

// ─── Preset generators ────────────────────────────────────────────────────────

export function generateBlobs(k: number, n = 60): KMeansPoint[] {
  const centers = [
    { x: 2.5, y: 2.5 },
    { x: 7.5, y: 2.5 },
    { x: 5, y: 7.5 },
    { x: 2, y: 8 },
    { x: 8, y: 8 },
    { x: 5, y: 5 },
  ].slice(0, k);
  const pts: KMeansPoint[] = [];
  const perCluster = Math.ceil(n / k);
  // Deterministic pseudo-random using LCG
  let seed = 42;
  function rand(): number {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  }
  for (let ci = 0; ci < centers.length; ci++) {
    for (let i = 0; i < perCluster && pts.length < n; i++) {
      const angle = rand() * Math.PI * 2;
      const r = rand() * 1.2;
      pts.push({
        x: Math.max(0.2, Math.min(9.8, centers[ci].x + Math.cos(angle) * r)),
        y: Math.max(0.2, Math.min(9.8, centers[ci].y + Math.sin(angle) * r)),
        cluster: 0,
      });
    }
  }
  return pts;
}

export function generateUniform(n = 60): KMeansPoint[] {
  let seed = 17;
  function rand(): number {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  }
  return Array.from({ length: n }, () => ({
    x: 0.5 + rand() * 9,
    y: 0.5 + rand() * 9,
    cluster: 0,
  }));
}

// ─── Lloyd's algorithm steps ──────────────────────────────────────────────────

function dist2(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

/** Assign each point to nearest centroid */
export function assignStep(pts: KMeansPoint[], centroids: Centroid[]): { points: KMeansPoint[]; changed: boolean } {
  let changed = false;
  const newPts = pts.map((pt) => {
    let best = 0;
    let bestDist = Infinity;
    for (let ci = 0; ci < centroids.length; ci++) {
      const d = dist2(pt, centroids[ci]);
      if (d < bestDist) { bestDist = d; best = ci; }
    }
    if (best !== pt.cluster) changed = true;
    return { ...pt, cluster: best };
  });
  return { points: newPts, changed };
}

/** Update centroids to mean of assigned points */
export function updateStep(pts: KMeansPoint[], k: number): Centroid[] {
  const sums = Array.from({ length: k }, () => ({ sx: 0, sy: 0, count: 0 }));
  for (const pt of pts) {
    const c = sums[pt.cluster];
    if (c) { c.sx += pt.x; c.sy += pt.y; c.count++; }
  }
  return sums.map((s, i) => s.count > 0 ? { x: s.sx / s.count, y: s.sy / s.count } : { x: 5, y: 5 + i });
}

/** Compute inertia = sum of squared distances to centroid */
export function computeInertia(pts: KMeansPoint[], centroids: Centroid[]): number {
  return pts.reduce((sum, pt) => sum + dist2(pt, centroids[pt.cluster] ?? { x: 5, y: 5 }), 0);
}

/** Initialize centroids randomly */
export function initRandom(pts: KMeansPoint[], k: number): Centroid[] {
  const shuffled = [...pts].sort(() => 0.5 - Math.sin(pts.length));
  return shuffled.slice(0, k).map((p) => ({ x: p.x, y: p.y }));
}

/** K-Means++ initialization */
export function initKMeansPP(pts: KMeansPoint[], k: number): Centroid[] {
  if (pts.length === 0) return [];
  const centroids: Centroid[] = [{ x: pts[0].x, y: pts[0].y }];
  while (centroids.length < k) {
    const dists = pts.map((pt) => {
      let minD = Infinity;
      for (const c of centroids) { const d = dist2(pt, c); if (d < minD) minD = d; }
      return minD;
    });
    const total = dists.reduce((a, b) => a + b, 0);
    let r = total * (0.6180339887); // deterministic "random" selection
    let chosen = pts[pts.length - 1];
    let cumsum = 0;
    for (let i = 0; i < pts.length; i++) {
      cumsum += dists[i];
      if (cumsum >= r) { chosen = pts[i]; break; }
    }
    centroids.push({ x: chosen.x, y: chosen.y });
  }
  return centroids;
}

// ─── Playground definition ────────────────────────────────────────────────────

const DEFAULT_POINTS = generateBlobs(3);

export default definePlayground<KMeansState, KMeansResult>({
  slug: 'ml/kmeans',
  title: 'K-Means Cluster',
  tagline: 'Drop points. Set K. Watch centroids migrate to equilibrium.',
  domain: 'ml',
  tags: ['clustering', 'unsupervised'],
  featured: true,

  initialState: {
    points: DEFAULT_POINTS,
    k: 3,
    preset: 'blobs',
    initStrategy: 'kmeanspp',
  },

  stateSchema: z.object({
    points: z.array(z.object({ x: z.number(), y: z.number(), cluster: z.number() })),
    k: z.number().int().min(2).max(6),
    preset: z.enum(['blobs', 'uniform', 'rings']),
    initStrategy: z.enum(['random', 'kmeanspp']),
  }),

  step: {
    init: (state): KMeansResult => {
      const centroids = state.initStrategy === 'kmeanspp'
        ? initKMeansPP(state.points, state.k)
        : initRandom(state.points, state.k);
      const { points } = assignStep(state.points, centroids);
      return {
        centroids,
        points,
        inertia: computeInertia(points, centroids),
        step: 0,
        phase: 'assign',
        changed: true,
      };
    },

    next: (state, result): KMeansResult => {
      if (result.phase === 'done' || !result.changed) {
        return { ...result, phase: 'done' };
      }
      if (result.phase === 'assign') {
        // Update phase: compute new centroids
        const newCentroids = updateStep(result.points, state.k);
        return {
          ...result,
          centroids: newCentroids,
          inertia: computeInertia(result.points, newCentroids),
          step: result.step + 1,
          phase: 'update',
        };
      } else {
        // Assign phase: reassign points
        const { points, changed } = assignStep(result.points, result.centroids);
        const inertia = computeInertia(points, result.centroids);
        return {
          ...result,
          points,
          inertia,
          step: result.step + 1,
          phase: changed ? 'assign' : 'done',
          changed,
        };
      }
    },

    isDone: (result): boolean => result.phase === 'done' || !result.changed,
  },

  render: (ctx) => <KMeansView ctx={ctx} />,

  howToPlay: {
    intro: 'Drop points on the canvas, set K clusters. Watch centroids migrate until they balance.',
    steps: [
      {
        action: 'Click on the canvas to add a point',
        effect: 'Inserts a new data point; the algorithm resets and re-initializes centroids',
        icon: 'click',
      },
      {
        action: 'Adjust the K slider',
        effect: 'Changes the number of clusters — centroids are re-seeded immediately',
        icon: 'slide',
      },
      {
        action: 'Switch initialization strategy to Random or K-Means++',
        effect: 'Affects where centroids start; K-Means++ spreads seeds apart for better results',
        icon: 'click',
      },
      {
        action: 'Press Step to advance one iteration',
        effect: 'Alternates between assign and update phases — watch centroids shift each step',
        icon: 'click',
      },
    ],
    notice: [
      'K-Means++ starts with smarter seeds, reducing the chance of poor local minima.',
      'Final clusters depend on initialization — try resetting with the same K to see variation.',
      'The rings preset is a hard case: K-Means assumes convex clusters and will fail on rings.',
    ],
  },

  presets: [
    {
      label: '3 blobs',
      description: 'Three well-separated Gaussian clusters — K-Means converges cleanly.',
      state: { preset: 'blobs', k: 3, initStrategy: 'kmeanspp', points: generateBlobs(3) },
    },
    {
      label: 'Uniform',
      description: 'Points spread evenly — no true structure, observe arbitrary cluster formation.',
      state: { preset: 'uniform', k: 3, initStrategy: 'kmeanspp', points: generateUniform() },
    },
  ],

  explain: [
    'K-Means partitions a dataset into K clusters by minimizing within-cluster variance. ',
    "Lloyd's algorithm alternates two steps: (1) Assign — each point joins the cluster whose ",
    'centroid is nearest by Euclidean distance. (2) Update — each centroid moves to the mean ',
    'of all points assigned to it. The algorithm repeats until no assignment changes.',
    '\n\n',
    'Inertia (within-cluster sum of squares) decreases monotonically with each iteration, ',
    'but K-Means can converge to a local minimum depending on initialization. ',
    'K-Means++ chooses initial centroids proportional to their distance from already-chosen ones, ',
    'reducing the chance of poor convergence. K-Means++ guarantees an O(log K) competitive ratio.',
    '\n\n',
    'Choosing K: the "elbow method" plots inertia vs K — look for the point where adding more ',
    'clusters yields diminishing returns. K-Means assumes convex, equally-sized clusters and ',
    'struggles with ring-shaped or highly non-convex data.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'from sklearn.cluster import KMeans',
      'import numpy as np',
      '',
      'X = np.array([[1, 2], [1, 4], [1, 0],',
      '              [10, 2], [10, 4], [10, 0]])',
      '',
      'kmeans = KMeans(n_clusters=2, init="k-means++", n_init=10)',
      'kmeans.fit(X)',
      '',
      'print("Labels:", kmeans.labels_)',
      'print("Centroids:", kmeans.cluster_centers_)',
      'print("Inertia:", kmeans.inertia_)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'What does K-Means++ improve compared to random initialization?',
      options: [
        'It always finds the global optimum',
        'It spreads initial centroids apart, reducing chance of poor local minima',
        'It uses fewer iterations',
        'It automatically determines the optimal K',
      ],
      correct: 1,
    },
    {
      prompt: 'Which type of dataset would K-Means struggle with most?',
      options: [
        'Well-separated spherical blobs',
        'High-dimensional data',
        'Ring-shaped (concentric) clusters',
        'Uniform random data',
      ],
      correct: 2,
    },
  ],
});
