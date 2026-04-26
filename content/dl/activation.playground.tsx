import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import FunctionPlot from '@numlab/viz/FunctionPlot';

// ─── Activation function definitions ─────────────────────────────────────────

type ActivationKey = 'relu' | 'sigmoid' | 'tanh' | 'gelu' | 'leaky_relu';

interface ActivationDef {
  label: string;
  fn: (x: number, alpha?: number) => number;
  deriv: (x: number, alpha?: number) => number;
  formula: string;
  hasParam: boolean;
  paramLabel?: string;
  paramMin?: number;
  paramMax?: number;
  paramDefault?: number;
}

function erfApprox(x: number): number {
  // Abramowitz & Stegun approximation for erf
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const p =
    t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const result = 1 - p * Math.exp(-x * x);
  return x >= 0 ? result : -result;
}

const ACTIVATIONS: Record<ActivationKey, ActivationDef> = {
  relu: {
    label: 'ReLU',
    fn: (x) => Math.max(0, x),
    deriv: (x) => (x > 0 ? 1 : 0),
    formula: 'f(x) = max(0, x)',
    hasParam: false,
  },
  sigmoid: {
    label: 'Sigmoid',
    fn: (x) => 1 / (1 + Math.exp(-x)),
    deriv: (x) => {
      const s = 1 / (1 + Math.exp(-x));
      return s * (1 - s);
    },
    formula: 'f(x) = 1 / (1 + e^(-x))',
    hasParam: false,
  },
  tanh: {
    label: 'Tanh',
    fn: (x) => Math.tanh(x),
    deriv: (x) => 1 - Math.pow(Math.tanh(x), 2),
    formula: 'f(x) = tanh(x)',
    hasParam: false,
  },
  gelu: {
    label: 'GELU',
    fn: (x) => 0.5 * x * (1 + erfApprox(x / Math.SQRT2)),
    deriv: (x) => {
      const cdf = 0.5 * (1 + erfApprox(x / Math.SQRT2));
      const pdf = Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
      return cdf + x * pdf;
    },
    formula: 'f(x) = x · Φ(x)',
    hasParam: false,
  },
  leaky_relu: {
    label: 'Leaky ReLU',
    fn: (x, alpha = 0.01) => (x >= 0 ? x : (alpha ?? 0.01) * x),
    deriv: (x, alpha = 0.01) => (x > 0 ? 1 : (alpha ?? 0.01)),
    formula: 'f(x) = x if x ≥ 0, else αx',
    hasParam: true,
    paramLabel: 'alpha',
    paramMin: 0.01,
    paramMax: 0.5,
    paramDefault: 0.1,
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────

type ActivationState = {
  activation: ActivationKey;
  xInput: number;
  showDerivative: boolean;
  alpha: number;  // leaky relu / param
};

type ActivationResult = {
  fx: number;
  fpx: number;
};

// ─── Compute ──────────────────────────────────────────────────────────────────

function computeActivation(state: ActivationState): ActivationResult {
  const def = ACTIVATIONS[state.activation];
  const fx = def.fn(state.xInput, state.alpha);
  const fpx = def.deriv(state.xInput, state.alpha);
  return { fx, fpx };
}

// ─── Render component ─────────────────────────────────────────────────────────

function ActivationRender({
  state,
  result,
  setState,
}: {
  state: ActivationState;
  result: ActivationResult;
  setState: (s: ActivationState | ((p: ActivationState) => ActivationState)) => void;
}) {
  const def = ACTIVATIONS[state.activation];

  function fmtN(n: number): string {
    if (!isFinite(n)) return String(n);
    return n.toFixed(4).replace(/\.?0+$/, '') || '0';
  }

  // Memoize the functions so FunctionPlot doesn't re-sample on every render
  // (FunctionPlot is pure SVG — it recalculates on prop change naturally)
  const fnPrimary = (x: number) => def.fn(x, state.alpha);
  const fnDerivative = state.showDerivative
    ? (x: number) => def.deriv(x, state.alpha)
    : undefined;

  const crosshair = { x: state.xInput, y: result.fx };

  return (
    <div className="activation-layout">
      {/* ── LEFT: Plot ────────────────────────────────────── */}
      <div className="activation-plot-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          output · function shape
        </div>
        <FunctionPlot
          fn={fnPrimary}
          domain={[-5, 5]}
          width={460}
          height={280}
          strokeColor="var(--lilac)"
          fill
          crosshair={crosshair}
          markers={[{ x: state.xInput, label: `x=${fmtN(state.xInput)}`, color: 'var(--lilac)' }]}
          xLabel="x"
          yLabel="f(x)"
          ariaLabel={`${def.label} activation function plot`}
          fnSecondary={fnDerivative}
          secondaryColor="var(--peach)"
          secondaryDash="5 3"
        />

        {/* Derivative toggle */}
        <div className="activation-deriv-toggle">
          <button
            type="button"
            className={`activation-deriv-btn${state.showDerivative ? ' active' : ''}`}
            onClick={() => setState((prev) => ({ ...prev, showDerivative: !prev.showDerivative }))}
            aria-pressed={state.showDerivative}
          >
            <span
              className="activation-deriv-swatch"
              style={{
                background: 'var(--peach)',
                borderStyle: 'dashed',
              }}
            />
            show f'(x)
          </button>
        </div>
      </div>

      {/* ── RIGHT: Controls ───────────────────────────────── */}
      <div className="activation-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · parameters
        </div>

        {/* Activation selector */}
        <div className="activation-section">
          <label className="activation-section-label">activation function</label>
          <div
            className="activation-chips"
            role="group"
            aria-label="activation function selector"
          >
            {(Object.keys(ACTIVATIONS) as ActivationKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.activation === key ? ' active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, activation: key }))}
                aria-pressed={state.activation === key}
              >
                {ACTIVATIONS[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* Optional alpha param (Leaky ReLU) */}
        {def.hasParam && (
          <div className="activation-section">
            <label
              className="activation-section-label"
              htmlFor="activation-alpha"
            >
              {def.paramLabel ?? 'alpha'}
              <span className="gd-param-val">{state.alpha.toFixed(2)}</span>
            </label>
            <input
              id="activation-alpha"
              type="range"
              className="gd-slider"
              min={def.paramMin ?? 0.01}
              max={def.paramMax ?? 0.5}
              step={0.01}
              value={state.alpha}
              onChange={(e) =>
                setState((prev) => ({ ...prev, alpha: Number(e.target.value) }))
              }
              aria-label={`alpha: ${state.alpha.toFixed(2)}`}
            />
            <div className="gd-slider-range">
              <span>{def.paramMin ?? '0.01'}</span>
              <span>{def.paramMax ?? '0.5'}</span>
            </div>
          </div>
        )}

        {/* x_input slider */}
        <div className="activation-section">
          <label
            className="activation-section-label"
            htmlFor="activation-xinput"
          >
            x input
            <span className="gd-param-val">{fmtN(state.xInput)}</span>
          </label>
          <input
            id="activation-xinput"
            type="range"
            className="gd-slider"
            min={-5}
            max={5}
            step={0.05}
            value={state.xInput}
            onChange={(e) =>
              setState((prev) => ({ ...prev, xInput: Number(e.target.value) }))
            }
            aria-label={`x input: ${fmtN(state.xInput)}`}
          />
          <div className="gd-slider-range">
            <span>-5</span>
            <span>5</span>
          </div>
        </div>

        {/* Readout panel */}
        <div className="activation-readout" aria-label="computed values">
          <div className="stat-row">
            <span className="stat-label">f(x)</span>
            <span className="stat-val">{fmtN(result.fx)}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">f'(x)</span>
            <span className="stat-val">{fmtN(result.fpx)}</span>
          </div>
        </div>

        {/* Formula card */}
        <div className="activation-formula-card" aria-label={`formula: ${def.formula}`}>
          <div className="activation-formula-label">formula</div>
          <div className="activation-formula-text">{def.formula}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<ActivationState, ActivationResult>({
  slug: 'dl/activation',
  title: 'Activation Shaper',
  tagline: 'Slide through ReLU, Sigmoid, Tanh. See how they reshape a signal.',
  domain: 'dl',
  tags: ['activation', 'function'],
  featured: false,

  initialState: {
    activation: 'relu',
    xInput: 0,
    showDerivative: false,
    alpha: 0.1,
  },

  stateSchema: z.object({
    activation: z.enum(['relu', 'sigmoid', 'tanh', 'gelu', 'leaky_relu']),
    xInput: z.number().min(-5).max(5),
    showDerivative: z.boolean(),
    alpha: z.number().min(0.01).max(0.5),
  }),

  compute: (state): ActivationResult => computeActivation(state),

  render: (ctx) =>
    React.createElement(ActivationRender, ctx as Parameters<typeof ActivationRender>[0]),

  howToPlay: {
    intro: 'Pick an activation function. See its shape and derivative side-by-side.',
    steps: [
      {
        action: 'Click a function chip',
        effect: 'The plot updates to show the selected activation curve',
        icon: 'click',
      },
      {
        action: 'Slide the x input',
        effect: 'Crosshair moves along the curve showing f(x) at that point',
        icon: 'slide',
      },
      {
        action: 'Toggle show f\'(x)',
        effect: 'Dashed derivative curve appears on the same plot',
        icon: 'click',
      },
      {
        action: 'Observe the readout panel',
        effect: 'f(x) and f\'(x) values update in real time',
        icon: 'observe',
      },
    ],
    notice: [
      'ReLU gradient is zero for all negative inputs — those neurons stop learning.',
      'Sigmoid and Tanh saturate near extremes, shrinking gradients toward zero.',
      'GELU is smooth everywhere, which benefits transformer-style architectures.',
    ],
  },

  presets: [
    {
      label: 'ReLU',
      description: 'Most common activation in modern networks',
      state: { activation: 'relu', xInput: 0, showDerivative: false, alpha: 0.1 },
    },
    {
      label: 'Sigmoid',
      description: 'Squashes output to (0, 1) — useful for probabilities',
      state: { activation: 'sigmoid', xInput: 0, showDerivative: false, alpha: 0.1 },
    },
    {
      label: 'Tanh',
      description: 'Zero-centered sigmoid variant — range (-1, 1)',
      state: { activation: 'tanh', xInput: 0, showDerivative: false, alpha: 0.1 },
    },
    {
      label: 'GELU',
      description: 'Used in BERT and GPT — smooth gating with Gaussian CDF',
      state: { activation: 'gelu', xInput: 0, showDerivative: false, alpha: 0.1 },
    },
    {
      label: 'Leaky ReLU',
      description: 'Small negative slope prevents dead neurons',
      state: { activation: 'leaky_relu', xInput: 0, showDerivative: false, alpha: 0.1 },
    },
  ],

  explain: [
    'Activation functions introduce non-linearity into neural networks. ',
    'Without them, a network with multiple layers reduces to a single linear transformation. ',
    'Non-linearity lets a network learn complex patterns from data.',
    '\n\n',
    'ReLU (Rectified Linear Unit) is the most common: f(x) = max(0, x). ',
    'It avoids the vanishing gradient problem that affected earlier activations like Sigmoid and Tanh, ',
    'because its gradient is always 1 for positive inputs. ',
    'Leaky ReLU allows a small negative slope to prevent dead neurons.',
    '\n\n',
    'GELU (Gaussian Error Linear Unit) is used in modern transformers (BERT, GPT). ',
    'It smoothly gates the input using the cumulative Gaussian distribution, ',
    'performing better in practice than ReLU on some architectures. ',
    "The derivative f'(x) shown as the dashed line reveals where the function changes fastest.",
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import torch',
      'import torch.nn as nn',
      '',
      '# Activation functions as PyTorch modules',
      'activations = {',
      '    "relu":       nn.ReLU(),',
      '    "sigmoid":    nn.Sigmoid(),',
      '    "tanh":       nn.Tanh(),',
      '    "gelu":       nn.GELU(),',
      '    "leaky_relu": nn.LeakyReLU(negative_slope=0.1),',
      '}',
      '',
      '# Apply to a range of values',
      'x = torch.linspace(-5, 5, 200)',
      '',
      'for name, act in activations.items():',
      '    y = act(x)',
      '    print(f"{name}: range [{y.min():.3f}, {y.max():.3f}]")',
      '',
      '# Using in a network layer',
      'model = nn.Sequential(',
      '    nn.Linear(128, 64),',
      '    nn.ReLU(),',
      '    nn.Linear(64, 10),',
      ')',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt:
        'Why does ReLU help with the vanishing gradient problem compared to Sigmoid?',
      options: [
        'ReLU always outputs values between 0 and 1, which are easier to differentiate',
        "ReLU's gradient is 1 for positive inputs, not a small fraction like Sigmoid's",
        'ReLU computes faster, so gradients reach earlier layers sooner',
        'Sigmoid saturates at large positive values, while ReLU does not saturate at all',
      ],
      correct: 1,
    },
    {
      prompt:
        "What is the derivative of ReLU at x = -2?",
      options: ['1', '-1', '0', '0.01'],
      correct: 2,
    },
  ],
});
