import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import SamplingView from './sampling-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type SamplingState = {
  signalFreq: number;   // Hz — original signal
  sampleRate: number;   // Hz — sampling frequency
  duration: number;     // seconds to display
};

type SamplingResult = {
  nyquistRate: number;          // 2 × signalFreq
  isAliased: boolean;           // sampleRate < nyquistRate
  aliasedFreq: number;          // apparent freq when aliased
  originalPoints: { x: number; y: number }[];
  samplePoints: { x: number; y: number }[];
  reconstructedPoints: { x: number; y: number }[];
};

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<SamplingState, SamplingResult>({
  slug: 'signals/sampling',
  title: 'Signal Sampling',
  tagline: 'Pick a frequency. See aliasing appear when you undersample.',
  domain: 'engineering',
  tags: ['signals', 'nyquist'],
  featured: true,

  initialState: {
    signalFreq: 5,
    sampleRate: 20,
    duration: 1,
  },

  stateSchema: z.object({
    signalFreq: z.number().min(1).max(20),
    sampleRate: z.number().min(1).max(100),
    duration: z.number().min(0.5).max(2),
  }),

  compute: ({ signalFreq, sampleRate, duration }): SamplingResult => {
    const nyquistRate = 2 * signalFreq;
    const isAliased = sampleRate < nyquistRate;

    // Aliased frequency: f_alias = |f_signal - round(f_signal/f_s) * f_s|
    const k = Math.round(signalFreq / sampleRate);
    const aliasedFreq = Math.abs(signalFreq - k * sampleRate);

    // Original signal: dense points (200 per second)
    const N_dense = Math.ceil(200 * duration);
    const originalPoints: { x: number; y: number }[] = [];
    for (let i = 0; i <= N_dense; i++) {
      const t = (i / N_dense) * duration;
      originalPoints.push({ x: t, y: Math.sin(2 * Math.PI * signalFreq * t) });
    }

    // Sample points
    const N_samples = Math.ceil(sampleRate * duration);
    const samplePoints: { x: number; y: number }[] = [];
    for (let i = 0; i <= N_samples; i++) {
      const t = i / sampleRate;
      if (t > duration) break;
      samplePoints.push({ x: t, y: Math.sin(2 * Math.PI * signalFreq * t) });
    }

    // Reconstructed: sinc interpolation (simplified — connect samples at perceived freq)
    const reconstructedPoints: { x: number; y: number }[] = [];
    const perceivedFreq = isAliased ? aliasedFreq : signalFreq;
    for (let i = 0; i <= N_dense; i++) {
      const t = (i / N_dense) * duration;
      reconstructedPoints.push({ x: t, y: Math.sin(2 * Math.PI * perceivedFreq * t) });
    }

    return {
      nyquistRate,
      isAliased,
      aliasedFreq,
      originalPoints,
      samplePoints,
      reconstructedPoints,
    };
  },

  render: (ctx) => <SamplingView ctx={ctx} />,

  howToPlay: {
    intro: 'Sample a signal too slowly, and aliasing disguises high frequencies as low ones.',
    steps: [
      {
        action: 'Slide the signal frequency',
        effect: 'Original signal oscillates faster — Nyquist rate (shown) rises with it',
        icon: 'slide',
      },
      {
        action: 'Slide the sample rate below the Nyquist rate',
        effect: 'Aliasing indicator activates — reconstructed signal appears at the wrong frequency',
        icon: 'slide',
      },
      {
        action: 'Raise sample rate back above 2 × signal frequency',
        effect: 'Reconstruction matches the original — aliasing disappears',
        icon: 'slide',
      },
      {
        action: 'Observe the three overlaid curves',
        effect: 'Original (solid), sample dots, and reconstructed (dashed) show the error clearly',
        icon: 'observe',
      },
    ],
    notice: [
      'Nyquist theorem: sample rate must be at least 2 × signal frequency to reconstruct accurately.',
      'The alias frequency = |f_signal − round(f_signal / f_s) × f_s|.',
      'Audio CDs use 44.1 kHz to cover the 20 kHz human hearing range (slightly more than 2×).',
    ],
  },

  presets: [
    {
      label: 'Above Nyquist',
      description: 'Sample rate well above 2× — clean reconstruction',
      state: { signalFreq: 5, sampleRate: 20, duration: 1 },
    },
    {
      label: 'At Nyquist',
      description: 'Exactly 2× — reconstruction is technically possible but marginal',
      state: { signalFreq: 5, sampleRate: 10, duration: 1 },
    },
    {
      label: 'Aliased',
      description: 'Below Nyquist — reconstructed frequency is wrong',
      state: { signalFreq: 8, sampleRate: 10, duration: 1 },
    },
  ],

  explain: [
    "The Nyquist-Shannon sampling theorem states that a signal must be sampled at least twice its highest frequency ",
    "to reconstruct it accurately. The minimum safe rate is the Nyquist rate = 2 × f_signal.",
    '\n\n',
    "When the sample rate falls below the Nyquist rate, aliasing occurs: the reconstructed signal appears at a ",
    "different (lower) frequency — the alias frequency. This is why digital audio uses sample rates of 44.1 kHz ",
    "for 20 kHz audio (slightly more than 2×). Anti-aliasing filters remove frequencies above f_s/2 before sampling.",
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'f_signal = 5    # Hz',
      'f_sample = 20   # Hz',
      'duration = 1    # second',
      '',
      '# Original signal',
      't_cont = np.linspace(0, duration, 1000)',
      'x_cont = np.sin(2 * np.pi * f_signal * t_cont)',
      '',
      '# Sampled signal',
      't_s = np.arange(0, duration, 1 / f_sample)',
      'x_s = np.sin(2 * np.pi * f_signal * t_s)',
      '',
      'nyquist = 2 * f_signal',
      'print(f"Nyquist rate: {nyquist} Hz")',
      'print(f"Aliased: {f_sample < nyquist}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'A signal has frequency 8 Hz. What is the minimum sample rate to avoid aliasing?',
      options: ['16 Hz', '8 Hz', '4 Hz', '32 Hz'],
      correct: 0,
    },
    {
      prompt: 'What phenomenon occurs when a signal is sampled below the Nyquist rate?',
      options: ['Aliasing', 'Amplification', 'Phase shift', 'Quantization'],
      correct: 0,
    },
    {
      prompt: 'Audio CD uses 44.1 kHz sample rate. What is the highest reproducible frequency?',
      options: ['22.05 kHz', '44.1 kHz', '88.2 kHz', '20 kHz'],
      correct: 0,
    },
  ],
});
