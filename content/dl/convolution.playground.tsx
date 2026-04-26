import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import { ConvolutionView } from './convolution-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type KernelPreset = 'edge' | 'blur' | 'sharpen' | 'emboss' | 'custom';
export type ImagePreset = 'edge-pattern' | 'checkerboard' | 'gradient' | 'custom';

export type ConvolutionState = {
  kernelPreset: KernelPreset;
  /** 3×3 kernel values */
  kernel: number[][];
  imagePreset: ImagePreset;
  /** Kernel position (center pixel) */
  kx: number;
  ky: number;
};

export type ConvolutionResult = {
  /** Input image pixels — 16×16 grayscale 0..255 */
  inputPixels: number[][];
  /** Output image pixels — same size (with padding) */
  outputPixels: number[][];
  /** The convolution value at current kernel position */
  currentValue: number;
  /** Breakdown of kernel × patch multiplication */
  patchValues: number[][];
};

// ─── Kernel presets ───────────────────────────────────────────────────────────

export const KERNEL_PRESETS: Record<KernelPreset, number[][]> = {
  edge: [
    [-1, -1, -1],
    [-1,  8, -1],
    [-1, -1, -1],
  ],
  blur: [
    [1/9, 1/9, 1/9],
    [1/9, 1/9, 1/9],
    [1/9, 1/9, 1/9],
  ],
  sharpen: [
    [ 0, -1,  0],
    [-1,  5, -1],
    [ 0, -1,  0],
  ],
  emboss: [
    [-2, -1,  0],
    [-1,  1,  1],
    [ 0,  1,  2],
  ],
  custom: [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ],
};

// ─── Image presets (16×16) ───────────────────────────────────────────────────

function makeEdgePattern(): number[][] {
  return Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) => {
      // Vertical edge at column 8
      if (c < 8) return 200;
      return 50;
    })
  );
}

function makeCheckerboard(): number[][] {
  return Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) =>
      (r + c) % 2 === 0 ? 220 : 40
    )
  );
}

function makeGradient(): number[][] {
  return Array.from({ length: 16 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) =>
      Math.round(40 + (c / 15) * 180)
    )
  );
}

const IMAGE_PRESETS: Record<ImagePreset, number[][]> = {
  'edge-pattern': makeEdgePattern(),
  'checkerboard': makeCheckerboard(),
  'gradient':     makeGradient(),
  'custom':       Array.from({ length: 16 }, () => Array(16).fill(128)),
};

// ─── Convolution computation ──────────────────────────────────────────────────

function applyConvolution(pixels: number[][], kernel: number[][]): number[][] {
  const rows = pixels.length;
  const cols = pixels[0].length;
  const half = Math.floor(kernel.length / 2);
  const output: number[][] = [];

  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      for (let kr = 0; kr < kernel.length; kr++) {
        for (let kc = 0; kc < kernel[0].length; kc++) {
          const pr = r + kr - half;
          const pc = c + kc - half;
          const pv = (pr >= 0 && pr < rows && pc >= 0 && pc < cols)
            ? pixels[pr][pc]
            : 0;
          sum += kernel[kr][kc] * pv;
        }
      }
      // Clamp to 0..255
      row.push(Math.max(0, Math.min(255, sum)));
    }
    output.push(row);
  }
  return output;
}

function computeConvolution(state: ConvolutionState): ConvolutionResult {
  const inputPixels = IMAGE_PRESETS[state.imagePreset];
  const kernel = state.kernelPreset === 'custom'
    ? state.kernel
    : KERNEL_PRESETS[state.kernelPreset];

  const outputPixels = applyConvolution(inputPixels, kernel);

  // Compute patch values at current kernel position
  const half = 1; // 3×3 kernel
  const patchValues: number[][] = [];
  for (let kr = 0; kr < 3; kr++) {
    const row: number[] = [];
    for (let kc = 0; kc < 3; kc++) {
      const pr = state.ky + kr - half;
      const pc = state.kx + kc - half;
      const pv = (pr >= 0 && pr < 16 && pc >= 0 && pc < 16)
        ? inputPixels[pr][pc]
        : 0;
      row.push(kernel[kr][kc] * pv);
    }
    patchValues.push(row);
  }

  const currentValue = patchValues.flat().reduce((a, b) => a + b, 0);

  return { inputPixels, outputPixels, currentValue, patchValues };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<ConvolutionState, ConvolutionResult>({
  slug: 'dl/convolution',
  title: 'Convolution Kernel',
  tagline: 'Pick a kernel. Drag it across an image. Watch features emerge.',
  domain: 'dl',
  tags: ['cnn', 'filter', 'convolution'],
  featured: true,

  initialState: {
    kernelPreset: 'edge',
    kernel: KERNEL_PRESETS.edge,
    imagePreset: 'edge-pattern',
    kx: 8,
    ky: 8,
  },

  stateSchema: z.object({
    kernelPreset: z.enum(['edge', 'blur', 'sharpen', 'emboss', 'custom']),
    kernel: z.array(z.array(z.number())).length(3),
    imagePreset: z.enum(['edge-pattern', 'checkerboard', 'gradient', 'custom']),
    kx: z.number().int().min(0).max(15),
    ky: z.number().int().min(0).max(15),
  }),

  compute: computeConvolution,

  render: (ctx) => React.createElement(ConvolutionView, ctx as Parameters<typeof ConvolutionView>[0]),

  howToPlay: {
    intro: 'Pick a kernel. Drag it across an image. Watch features emerge.',
    steps: [
      {
        action: 'Pick a kernel preset from the selector',
        effect: 'Kernel values update and the full output image recomputes',
        icon: 'click',
      },
      {
        action: 'Drag the kernel position across the input image',
        effect: 'Highlighted patch and output pixel value update at each position',
        icon: 'drag',
      },
      {
        action: 'Observe the output image alongside the input',
        effect: 'Edges sharpen, blur softens, or emboss creates depth',
        icon: 'observe',
      },
      {
        action: 'Select "custom" kernel and edit individual weights',
        effect: 'Design your own filter and see how it responds',
        icon: 'type',
      },
    ],
    notice: [
      'Edge kernels respond to pixel intensity changes, not absolute brightness.',
      'Blur averages the neighborhood, suppressing noise and fine detail.',
      'CNNs learn these kernel values automatically from training data.',
    ],
  },

  presets: [
    {
      label: 'Edge detect',
      description: 'Highlights sharp intensity boundaries',
      state: { kernelPreset: 'edge', kernel: KERNEL_PRESETS.edge, imagePreset: 'edge-pattern', kx: 8, ky: 8 },
    },
    {
      label: 'Sharpen',
      description: 'Amplifies center relative to surroundings',
      state: { kernelPreset: 'sharpen', kernel: KERNEL_PRESETS.sharpen, imagePreset: 'gradient', kx: 8, ky: 8 },
    },
    {
      label: 'Blur',
      description: 'Averages each pixel with its neighbors',
      state: { kernelPreset: 'blur', kernel: KERNEL_PRESETS.blur, imagePreset: 'checkerboard', kx: 8, ky: 8 },
    },
    {
      label: 'Emboss',
      description: 'Creates a directional 3D-relief effect',
      state: { kernelPreset: 'emboss', kernel: KERNEL_PRESETS.emboss, imagePreset: 'edge-pattern', kx: 8, ky: 8 },
    },
    {
      label: 'Identity',
      description: 'Passes the image through unchanged',
      state: { kernelPreset: 'custom', kernel: [[0,0,0],[0,1,0],[0,0,0]], imagePreset: 'checkerboard', kx: 8, ky: 8 },
    },
  ],

  explain: [
    'Convolution slides a small matrix (the kernel) across an image, computing a weighted sum ',
    'of each pixel neighborhood: output[x,y] = Σ kernel[i,j] × image[x+i, y+j].',
    '\n\n',
    'Different kernels detect different features. An edge-detection kernel has positive center weight ',
    'and negative surrounding weights — it outputs high values where intensity changes sharply. ',
    'A blur kernel averages neighbors, smoothing out noise. ',
    'A sharpening kernel amplifies center relative to surroundings.',
    '\n\n',
    'CNNs (Convolutional Neural Networks) don\'t hand-craft these kernels — they learn them from data. ',
    'Early layers learn simple features like edges and textures; deeper layers combine them into ',
    'complex detectors like eyes, wheels, or faces.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      'from scipy.signal import convolve2d',
      '',
      '# Edge detection kernel',
      'edge_kernel = np.array([',
      '    [-1, -1, -1],',
      '    [-1,  8, -1],',
      '    [-1, -1, -1],',
      '])',
      '',
      '# Create a test image (checkerboard)',
      'img = np.zeros((16, 16))',
      'img[::2, ::2] = 220',
      'img[1::2, 1::2] = 220',
      '',
      '# Apply convolution (\'same\' keeps size, \'fill\' pads with 0)',
      'output = convolve2d(img, edge_kernel, mode=\'same\', boundary=\'fill\')',
      'output = np.clip(output, 0, 255)',
      'print("Max response:", output.max())',
      '',
      '# PyTorch equivalent (CNN layer)',
      'import torch',
      'import torch.nn as nn',
      '',
      'conv = nn.Conv2d(1, 1, kernel_size=3, padding=1, bias=False)',
      'with torch.no_grad():',
      '    conv.weight[0, 0] = torch.tensor(edge_kernel, dtype=torch.float32)',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'Why does the edge-detection kernel produce high values at boundaries?',
      options: [
        'It averages the surrounding pixels, which are all different at edges',
        'The large positive center and negative surround amplify contrast between regions',
        'It sums the absolute values of all neighboring pixels',
        'Edges have higher pixel values than smooth regions',
      ],
      correct: 1,
    },
    {
      prompt: 'What is the output size of convolving a 16×16 image with a 3×3 kernel using "same" padding?',
      options: ['14×14', '16×16', '18×18', '13×13'],
      correct: 1,
    },
    {
      prompt: 'In a CNN, who sets the values in the convolutional kernels?',
      options: [
        'A domain expert hand-crafts them based on the task',
        'The kernels are randomly sampled and fixed at inference',
        'The training process learns them via gradient descent',
        'They are copied from classical image processing libraries',
      ],
      correct: 2,
    },
  ],
});
