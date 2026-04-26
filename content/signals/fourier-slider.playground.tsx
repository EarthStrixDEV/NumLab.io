import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import FourierSliderView from './fourier-slider-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

type Harmonic = {
  amplitude: number; // 0–1
  phase: number;     // 0–2π, radians
  enabled: boolean;
};

type FourierState = {
  harmonics: [Harmonic, Harmonic, Harmonic, Harmonic, Harmonic];
  preset: string;
};

type WavePoint = { x: number; y: number };

type FourierResult = {
  outputWave: WavePoint[];
  harmonicWaves: WavePoint[][];
  maxAmplitude: number;
};

const harmonicSchema = z.object({
  amplitude: z.number(),
  phase: z.number(),
  enabled: z.boolean(),
});

// ─── Pure helpers ─────────────────────────────────────────────────────────────

const SAMPLES = 256;
const TWO_PI = Math.PI * 2;

function sampleWave(harmonics: Harmonic[]): { output: WavePoint[]; components: WavePoint[][] } {
  const output: WavePoint[] = [];
  const components: WavePoint[][] = harmonics.map(() => []);

  for (let i = 0; i < SAMPLES; i++) {
    const t = (i / SAMPLES) * TWO_PI;
    let sum = 0;
    harmonics.forEach((h, n) => {
      const freq = n + 1;
      const v = h.enabled ? h.amplitude * Math.sin(freq * t + h.phase) : 0;
      components[n].push({ x: t, y: v });
      sum += v;
    });
    output.push({ x: t, y: sum });
  }

  return { output, components };
}

// ─── definePlayground ─────────────────────────────────────────────────────────

export default definePlayground<FourierState, FourierResult>({
  slug: 'signals/fourier-slider',
  title: 'Fourier Slider',
  tagline: 'Add sine waves together. Build any waveform from harmonics.',
  domain: 'math',
  tags: ['signals', 'wave'],
  featured: true,

  initialState: {
    harmonics: [
      { amplitude: 1,    phase: 0, enabled: true  },
      { amplitude: 0,    phase: 0, enabled: true  },
      { amplitude: 0.33, phase: 0, enabled: true  },
      { amplitude: 0,    phase: 0, enabled: true  },
      { amplitude: 0.2,  phase: 0, enabled: true  },
    ],
    preset: 'custom',
  },

  stateSchema: z.object({
    harmonics: z.tuple([
      harmonicSchema,
      harmonicSchema,
      harmonicSchema,
      harmonicSchema,
      harmonicSchema,
    ]),
    preset: z.string(),
  }),

  compute: ({ harmonics }): FourierResult => {
    const { output, components } = sampleWave(harmonics);
    const ys = output.map((p) => Math.abs(p.y));
    const maxAmplitude = ys.length ? Math.max(...ys) : 1;
    return {
      outputWave: output,
      harmonicWaves: components,
      maxAmplitude: Math.max(maxAmplitude, 0.1),
    };
  },

  render: (ctx) => <FourierSliderView ctx={ctx} />,

  howToPlay: {
    intro: 'Add sine waves together to build any waveform. Every periodic signal is a sum of harmonics.',
    steps: [
      {
        action: 'Slide the amplitude sliders for each harmonic',
        effect: 'The composite waveform reshapes as each frequency contributes more or less',
        icon: 'slide',
      },
      {
        action: 'Slide the phase sliders',
        effect: 'The harmonic shifts horizontally — the wave delays or advances without changing shape',
        icon: 'slide',
      },
      {
        action: 'Toggle individual harmonics on or off',
        effect: 'Hear and see which frequencies form each waveform feature',
        icon: 'click',
      },
      {
        action: 'Click a preset chip to load a named waveform',
        effect: 'The sliders jump to the exact amplitudes needed to approximate that wave',
        icon: 'click',
      },
    ],
    notice: [
      'A square wave uses only odd harmonics — 1st, 3rd, 5th — with amplitudes 1/n',
      'Adding more harmonics sharpens the edges, but they never become perfectly vertical',
    ],
  },

  presets: [
    {
      label: 'Square wave',
      description: 'Odd harmonics with 1/n amplitude',
      state: {
        harmonics: [
          { amplitude: 1,    phase: 0, enabled: true  },
          { amplitude: 0,    phase: 0, enabled: true  },
          { amplitude: 0.33, phase: 0, enabled: true  },
          { amplitude: 0,    phase: 0, enabled: true  },
          { amplitude: 0.2,  phase: 0, enabled: true  },
        ],
        preset: 'square',
      },
    },
    {
      label: 'Sawtooth',
      description: 'All harmonics with 1/n amplitude',
      state: {
        harmonics: [
          { amplitude: 1,    phase: 0, enabled: true  },
          { amplitude: 0.5,  phase: 0, enabled: true  },
          { amplitude: 0.33, phase: 0, enabled: true  },
          { amplitude: 0.25, phase: 0, enabled: true  },
          { amplitude: 0.2,  phase: 0, enabled: true  },
        ],
        preset: 'sawtooth',
      },
    },
    {
      label: 'Triangle',
      description: 'Odd harmonics with 1/n² amplitude',
      state: {
        harmonics: [
          { amplitude: 1,    phase: 0, enabled: true  },
          { amplitude: 0,    phase: 0, enabled: true  },
          { amplitude: 0.11, phase: 0, enabled: true  },
          { amplitude: 0,    phase: 0, enabled: true  },
          { amplitude: 0.04, phase: 0, enabled: true  },
        ],
        preset: 'triangle',
      },
    },
  ],

  explain: [
    'The Fourier series states that any periodic waveform can be decomposed into — or built from — a sum of sine and cosine waves at integer multiples of a fundamental frequency. ',
    'These integer multiples are called harmonics.\n\n',
    'The 1st harmonic (fundamental) sets the base frequency. ',
    'The 2nd harmonic oscillates twice as fast, the 3rd three times, and so on. ',
    'By adjusting the amplitude and phase of each harmonic, you can sculpt complex waveforms. ',
    'A square wave, for instance, uses only odd harmonics (1, 3, 5...) with amplitudes 1/n — ',
    'as you add more, the steep edges sharpen but never fully resolve (the Gibbs phenomenon).',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      'import matplotlib.pyplot as plt',
      '',
      't = np.linspace(0, 2 * np.pi, 512)',
      '',
      '# Square wave approximation (first 5 odd harmonics)',
      'amplitudes = [1, 0, 1/3, 0, 1/5]',
      'wave = np.zeros_like(t)',
      '',
      'for n, amp in enumerate(amplitudes, start=1):',
      '    wave += amp * np.sin(n * t)',
      '',
      '# Fast Fourier Transform',
      'spectrum = np.abs(np.fft.rfft(wave))',
      'freqs = np.fft.rfftfreq(len(t))',
      '',
      'plt.plot(t, wave)',
      'plt.title("Fourier approximation")',
      'plt.show()',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'A square wave is made up of which harmonics?',
      options: [
        'Only odd harmonics (1st, 3rd, 5th...) with amplitudes decreasing as 1/n',
        'Only even harmonics (2nd, 4th, 6th...) with equal amplitudes',
        'All harmonics with equal amplitudes',
        'Only the fundamental (1st harmonic) with no others',
      ],
      correct: 0,
    },
    {
      prompt: 'What happens when you increase the phase of a harmonic from 0 to π?',
      options: [
        'The harmonic shifts horizontally — it is delayed or advanced in time',
        'The harmonic doubles in amplitude',
        'The harmonic frequency doubles',
        'The harmonic is removed from the sum',
      ],
      correct: 0,
    },
  ],
});
