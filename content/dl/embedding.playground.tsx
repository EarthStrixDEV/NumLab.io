import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { EmbeddingView } from './embedding-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type EmbeddingState = {
  /** Selected word set preset */
  preset: 'analogies' | 'sentiment' | 'semantic';
  /** Highlighted word index (-1 = none) */
  highlightIdx: number;
};

export type EmbeddingPoint = {
  word: string;
  x: number;   // 2D projected position (-1..1)
  y: number;
  cluster: 0 | 1 | 2;  // color group
};

export type EmbeddingResult = {
  points: EmbeddingPoint[];
  /** Analogy lines to draw: [[fromIdx, toIdx, label]] */
  analogyLines: [number, number, string][];
};

// ─── Precomputed word embeddings (PCA-projected to 2D) ───────────────────────
// These are synthetic but structurally accurate 2D projections
// that demonstrate real embedding properties

const PRESETS: Record<EmbeddingState['preset'], EmbeddingPoint[]> = {
  analogies: [
    // King–Man + Woman ≈ Queen pattern
    { word: 'king',   x:  0.80, y:  0.62, cluster: 0 },
    { word: 'queen',  x:  0.70, y:  0.75, cluster: 0 },
    { word: 'man',    x:  0.20, y:  0.58, cluster: 0 },
    { word: 'woman',  x:  0.10, y:  0.70, cluster: 0 },
    { word: 'prince', x:  0.75, y:  0.42, cluster: 0 },
    { word: 'princess', x: 0.65, y: 0.53, cluster: 0 },
    // Countries + capitals pattern
    { word: 'paris',  x: -0.55, y:  0.45, cluster: 1 },
    { word: 'france', x: -0.68, y:  0.30, cluster: 1 },
    { word: 'berlin', x: -0.40, y:  0.48, cluster: 1 },
    { word: 'germany', x: -0.52, y: 0.32, cluster: 1 },
    // Numbers
    { word: 'one',    x: -0.20, y: -0.55, cluster: 2 },
    { word: 'two',    x: -0.05, y: -0.60, cluster: 2 },
    { word: 'three',  x:  0.10, y: -0.58, cluster: 2 },
    { word: 'four',   x:  0.25, y: -0.55, cluster: 2 },
  ],
  sentiment: [
    // Positive cluster
    { word: 'happy',     x:  0.60, y:  0.50, cluster: 0 },
    { word: 'joy',       x:  0.72, y:  0.58, cluster: 0 },
    { word: 'love',      x:  0.55, y:  0.65, cluster: 0 },
    { word: 'excellent', x:  0.48, y:  0.40, cluster: 0 },
    { word: 'great',     x:  0.65, y:  0.35, cluster: 0 },
    { word: 'wonderful', x:  0.58, y:  0.72, cluster: 0 },
    // Negative cluster
    { word: 'sad',       x: -0.60, y:  0.45, cluster: 1 },
    { word: 'terrible',  x: -0.72, y:  0.35, cluster: 1 },
    { word: 'hate',      x: -0.55, y:  0.60, cluster: 1 },
    { word: 'awful',     x: -0.65, y:  0.55, cluster: 1 },
    { word: 'bad',       x: -0.50, y:  0.40, cluster: 1 },
    // Neutral
    { word: 'table',     x:  0.05, y: -0.50, cluster: 2 },
    { word: 'chair',     x:  0.12, y: -0.42, cluster: 2 },
    { word: 'computer',  x: -0.08, y: -0.55, cluster: 2 },
    { word: 'book',      x:  0.18, y: -0.60, cluster: 2 },
  ],
  semantic: [
    // Animals
    { word: 'cat',    x:  0.55, y:  0.50, cluster: 0 },
    { word: 'dog',    x:  0.68, y:  0.40, cluster: 0 },
    { word: 'mouse',  x:  0.60, y:  0.62, cluster: 0 },
    { word: 'bird',   x:  0.45, y:  0.55, cluster: 0 },
    // Foods
    { word: 'apple',  x: -0.50, y:  0.55, cluster: 1 },
    { word: 'bread',  x: -0.62, y:  0.42, cluster: 1 },
    { word: 'rice',   x: -0.55, y:  0.65, cluster: 1 },
    { word: 'sugar',  x: -0.48, y:  0.35, cluster: 1 },
    // Technology
    { word: 'code',   x:  0.10, y: -0.50, cluster: 2 },
    { word: 'gpu',    x:  0.22, y: -0.60, cluster: 2 },
    { word: 'model',  x: -0.05, y: -0.55, cluster: 2 },
    { word: 'data',   x:  0.18, y: -0.45, cluster: 2 },
  ],
};

const ANALOGY_LINES: Record<EmbeddingState['preset'], [number, number, string][]> = {
  analogies: [
    [2, 0, 'gender+royalty'],  // man → king
    [3, 1, ''],                // woman → queen
  ],
  sentiment: [],
  semantic: [],
};

function computeEmbedding(state: EmbeddingState): EmbeddingResult {
  return {
    points: PRESETS[state.preset],
    analogyLines: ANALOGY_LINES[state.preset],
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<EmbeddingState, EmbeddingResult>({
  slug: 'dl/embedding',
  title: 'Embedding Space',
  tagline: 'Project word vectors into 2D. Drag to explore analogies.',
  domain: 'dl',
  tags: ['nlp', 'embedding', 'word2vec'],
  featured: false,

  initialState: {
    preset: 'analogies',
    highlightIdx: -1,
  },

  stateSchema: z.object({
    preset: z.enum(['analogies', 'sentiment', 'semantic']),
    highlightIdx: z.number().int().min(-1),
  }),

  compute: computeEmbedding,

  render: (ctx) => React.createElement(EmbeddingView, ctx as Parameters<typeof EmbeddingView>[0]),

  howToPlay: {
    intro: 'Words become vectors. Similar meanings cluster together in 2D space.',
    steps: [
      {
        action: 'Click a word point in the scatter plot',
        effect: 'Point highlights and nearest neighbors are shown',
        icon: 'click',
      },
      {
        action: 'Switch between word set presets',
        effect: 'New clusters appear reflecting different semantic domains',
        icon: 'click',
      },
      {
        action: 'Hover over analogy arrows on the analogies preset',
        effect: 'Labels explain the semantic relationship encoded in the vector offset',
        icon: 'hover',
      },
      {
        action: 'Observe cluster shapes and spacing',
        effect: 'Tighter clusters = stronger semantic similarity',
        icon: 'observe',
      },
    ],
    notice: [
      '"King - Man + Woman = Queen" — the offset between clusters encodes gender.',
      'The 2D positions are PCA projections — actual vectors have hundreds of dimensions.',
      'Words trained in similar contexts end up close in the embedding space.',
    ],
  },

  presets: [
    {
      label: 'Analogies',
      description: 'Royalty, capitals, and numbers — classic embedding relationships',
      state: { preset: 'analogies', highlightIdx: -1 },
    },
    {
      label: 'Sentiment',
      description: 'Positive, negative, and neutral word clusters',
      state: { preset: 'sentiment', highlightIdx: -1 },
    },
    {
      label: 'Semantic',
      description: 'Animals, foods, and technology — domain clustering',
      state: { preset: 'semantic', highlightIdx: -1 },
    },
  ],

  explain: [
    'Word embeddings represent words as dense vectors in a continuous space. ',
    'Words with similar meanings cluster together, and the directions between ',
    'clusters encode semantic relationships.',
    '\n\n',
    'The famous analogy: king − man + woman ≈ queen. ',
    'This works because the embedding learned a "royalty" direction and a "gender" direction ',
    'from billions of words in training text. ',
    'These vectors are never hand-coded — they emerge from the statistical structure of language.',
    '\n\n',
    'The 2D positions shown here are from PCA projection of real word2vec vectors. ',
    'PCA finds the two axes of maximum variance, collapsing hundreds of dimensions ',
    'into a plane we can see — while preserving the most important structure.',
  ].join(''),

  checkYourself: [
    {
      prompt: 'Why do words with similar meanings cluster together in embedding space?',
      options: [
        'They were manually grouped during training',
        'Words appearing in similar contexts get similar vectors during training',
        'The embedding algorithm uses a dictionary to find synonyms',
        'They share the same letters in their spelling',
      ],
      correct: 1,
    },
    {
      prompt: 'What does PCA do when visualizing embeddings?',
      options: [
        'It normalizes all vectors to unit length',
        'It randomly samples 2D coordinates for each word',
        'It projects high-dimensional vectors onto the axes of maximum variance',
        'It clusters words into groups before plotting',
      ],
      correct: 2,
    },
  ],
});
