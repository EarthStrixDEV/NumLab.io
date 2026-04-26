import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { AttentionView } from './attention-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type AttentionState = {
  sentence: string;
  headIdx: number;  // 0..3 (4 attention heads)
  selectedToken: number; // -1 = none
};

export type AttentionResult = {
  tokens: string[];
  /** attention[head][query_token][key_token] — softmax scores */
  attention: number[][][];
  /** The attention matrix for the selected head */
  headMatrix: number[][];
};

// ─── Preset sentences ─────────────────────────────────────────────────────────

const PRESET_SENTENCES = [
  'The cat sat on the mat',
  'She said he was wrong',
  'The model learns from data',
];

// ─── Synthetic attention generation ──────────────────────────────────────────
// We generate structurally plausible synthetic attention patterns
// (in production this would come from a real model's attention weights)

function softmax(arr: number[]): number[] {
  const max = Math.max(...arr);
  const exps = arr.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

function dotProduct(a: number[], b: number[]): number {
  return a.reduce((s, v, i) => s + v * b[i], 0);
}

/** Deterministic seeded random (simple LCG for reproducibility) */
function seededRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function generateTokenEmbedding(token: string, dim: number, seed: number): number[] {
  const rng = seededRand(seed + token.charCodeAt(0) * 31 + token.length * 97);
  return Array.from({ length: dim }, () => (rng() * 2 - 1) * 0.5);
}

/**
 * Generate 4 attention heads for a given token list.
 * Head 0: positional (attend to nearby tokens)
 * Head 1: syntactic (deterministic structure based on token position)
 * Head 2: local (diagonal-ish — each token attends to itself + neighbors)
 * Head 3: global (more uniform, spread across all tokens)
 */
function generateAttention(tokens: string[], headIdx: number): number[][] {
  const n = tokens.length;
  const DIM = 8;
  const SCALE = Math.sqrt(DIM);

  // Seed for reproducibility per sentence
  const sentSeed = tokens.join('').split('').reduce((s, c) => s + c.charCodeAt(0), 0);

  const Q = tokens.map((t, i) => generateTokenEmbedding(t, DIM, sentSeed + i * 100 + headIdx * 1000));
  const K = tokens.map((t, i) => generateTokenEmbedding(t, DIM, sentSeed + i * 200 + headIdx * 1000 + 500));

  // Raw attention scores: Q · Kᵀ / sqrt(dk)
  const rawScores: number[][] = Q.map((q) =>
    K.map((k) => dotProduct(q, k) / SCALE)
  );

  // Head-specific bias to create interesting patterns
  for (let qi = 0; qi < n; qi++) {
    for (let ki = 0; ki < n; ki++) {
      const dist = Math.abs(qi - ki);
      if (headIdx === 0) {
        // Head 0: positional — boost nearby tokens
        rawScores[qi][ki] += Math.max(0, 1.5 - dist * 0.7);
      } else if (headIdx === 1) {
        // Head 1: self-attention heavy — boost diagonal
        if (dist === 0) rawScores[qi][ki] += 2.0;
        if (dist === 1) rawScores[qi][ki] += 0.5;
      } else if (headIdx === 2) {
        // Head 2: content-based — boost first & last
        if (ki === 0 || ki === n - 1) rawScores[qi][ki] += 1.0;
      } else {
        // Head 3: global — flatten scores (more uniform)
        rawScores[qi][ki] -= dist * 0.1;
      }
    }
  }

  return rawScores.map((row) => softmax(row));
}

function computeAttention(state: AttentionState): AttentionResult {
  const raw = state.sentence.trim() || 'The cat sat on the mat';
  // Tokenize by whitespace, limit to 12 tokens
  const tokens = raw.split(/\s+/).filter(Boolean).slice(0, 12);

  // Generate all 4 heads
  const attention: number[][][] = [0, 1, 2, 3].map((h) =>
    generateAttention(tokens, h)
  );

  const headMatrix = attention[state.headIdx] ?? attention[0];

  return { tokens, attention, headMatrix };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<AttentionState, AttentionResult>({
  slug: 'dl/attention',
  title: 'Attention Heatmap',
  tagline: 'Input a sentence. See which tokens attend to which.',
  domain: 'dl',
  tags: ['attention', 'transformer', 'nlp'],
  featured: true,

  initialState: {
    sentence: 'The cat sat on the mat',
    headIdx: 0,
    selectedToken: -1,
  },

  stateSchema: z.object({
    sentence: z.string().min(3).max(100),
    headIdx: z.number().int().min(0).max(3),
    selectedToken: z.number().int().min(-1),
  }),

  compute: computeAttention,

  render: (ctx) => React.createElement(AttentionView, ctx as Parameters<typeof AttentionView>[0]),

  howToPlay: {
    intro: 'Each token pays attention to others. Heatmap shows how much.',
    steps: [
      {
        action: 'Type a sentence in the input field',
        effect: 'Tokens are extracted and attention scores recompute',
        icon: 'type',
      },
      {
        action: 'Click a token in the heatmap',
        effect: 'Row highlights to show what that token attends to',
        icon: 'click',
      },
      {
        action: 'Switch between attention heads with the selector',
        effect: 'Each head reveals a different pattern across the sentence',
        icon: 'click',
      },
      {
        action: 'Hover cells in the attention matrix',
        effect: 'Exact attention score shown for that query-key pair',
        icon: 'hover',
      },
    ],
    notice: [
      'Different heads specialize — one may track position, another syntax.',
      'Rows sum to 1.0 because softmax converts raw scores to probabilities.',
      'Short sentences produce smaller matrices that are easier to interpret.',
    ],
  },

  presets: [
    {
      label: 'The cat sat',
      description: 'Simple subject-verb sentence with clear structure',
      state: { sentence: 'The cat sat on the mat', headIdx: 0, selectedToken: -1 },
    },
    {
      label: 'Coreference',
      description: 'Pronoun reference creates cross-token attention',
      state: { sentence: 'She said he was wrong', headIdx: 1, selectedToken: -1 },
    },
    {
      label: 'Domain sentence',
      description: 'ML terminology triggers content-based attention',
      state: { sentence: 'The model learns from data', headIdx: 2, selectedToken: -1 },
    },
  ],

  explain: [
    'Attention lets each token in a sequence look at every other token when computing its representation. ',
    'The formula: Attention(Q, K, V) = softmax(QKᵀ / √d_k) · V.',
    '\n\n',
    'Each token creates a Query (what am I looking for?), Keys (what do I have?), and Values (what I contribute). ',
    'The dot product QKᵀ scores how much each query matches each key. ',
    'Dividing by √d_k prevents the dot products from growing too large (which saturates softmax). ',
    'The softmax converts raw scores into probabilities that sum to 1 across each row.',
    '\n\n',
    'Transformers use multi-head attention — running several attention operations in parallel. ',
    'Different heads learn to attend to different patterns: position, syntax, or content. ',
    'The four heads here are synthetic but structurally accurate demonstrations of these patterns.',
  ].join(''),
});
