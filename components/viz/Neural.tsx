'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface NeuralProps {
  /** Number of neurons per layer, e.g. [2, 4, 4, 1] */
  layers: number[];
  /**
   * weights[layer][fromNeuron][toNeuron] — used to color connection lines.
   * Optional; when absent, all connections are drawn in default border color.
   */
  weights?: number[][][];
  /**
   * activations[layer][neuron] — 0..1 values for activation intensity.
   * When provided, neurons blend toward their accent color.
   */
  activations?: number[][];
  /** Zero-based layer index that should emit a fire pulse animation. */
  fireLayer?: number;
  /** Neuron diameter in px. Default 34. */
  neuronSize?: number;
  /** Canvas dimensions in px. Default 320 × 280. */
  width?: number;
  height?: number;
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function layerType(idx: number, total: number): 'input' | 'hidden' | 'output' {
  if (idx === 0) return 'input';
  if (idx === total - 1) return 'output';
  return 'hidden';
}

// ─── Single Neuron (with Framer Motion for fire pulse) ───────────────────────

interface NeuronProps {
  type: 'input' | 'hidden' | 'output';
  activation?: number;
  firing: boolean;
  size: number;
  ariaLabel: string;
}

function Neuron({ type, activation, firing, size, ariaLabel }: NeuronProps) {
  const controls = useAnimation();
  const hasFired = useRef(false);

  useEffect(() => {
    if (firing && !hasFired.current) {
      hasFired.current = true;
      controls.start({
        scale: [1, 1.28, 1],
        transition: { duration: 0.7, ease: [0.34, 1.4, 0.64, 1] },
      }).then(() => {
        hasFired.current = false;
      });
    }
  }, [firing, controls]);

  const isActive = activation !== undefined && activation > 0.1;

  return (
    <motion.div
      animate={controls}
      className={`neural-neuron layer-${type}${isActive ? ' active' : ''}`}
      style={{ width: size, height: size }}
      aria-label={ariaLabel}
      role="presentation"
    />
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Neural({
  layers,
  weights,
  activations,
  fireLayer,
  neuronSize = 34,
  width = 320,
  height = 280,
  className = '',
}: NeuralProps) {
  const [svgLines, setSvgLines] = useState<
    { x1: number; y1: number; x2: number; y2: number; active: boolean; key: string }[]
  >([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);

  const totalLayers = layers.length;

  // After DOM render, measure neuron positions to draw SVG connections
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const lines: typeof svgLines = [];

    for (let li = 0; li < totalLayers - 1; li++) {
      const colA = colRefs.current[li];
      const colB = colRefs.current[li + 1];
      if (!colA || !colB) continue;

      const neuronEls_A = Array.from(colA.querySelectorAll<HTMLElement>('[data-neuron]'));
      const neuronEls_B = Array.from(colB.querySelectorAll<HTMLElement>('[data-neuron]'));

      for (let ni = 0; ni < neuronEls_A.length; ni++) {
        for (let nj = 0; nj < neuronEls_B.length; nj++) {
          const rA = neuronEls_A[ni].getBoundingClientRect();
          const rB = neuronEls_B[nj].getBoundingClientRect();

          const x1 = rA.left + rA.width / 2 - containerRect.left;
          const y1 = rA.top  + rA.height / 2 - containerRect.top;
          const x2 = rB.left + rB.width / 2 - containerRect.left;
          const y2 = rB.top  + rB.height / 2 - containerRect.top;

          // Weight-based activation: if weight exists and high, mark active
          const w = weights?.[li]?.[ni]?.[nj];
          const active = w !== undefined && Math.abs(w) > 0.5;

          lines.push({ x1, y1, x2, y2, active, key: `${li}-${ni}-${nj}` });
        }
      }
    }

    setSvgLines(lines);
  // Re-measure whenever layers/weights change or on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers.join(','), JSON.stringify(weights)]);

  const LAYER_LABELS = ['input', 'hidden', 'output'];

  return (
    <div
      ref={containerRef}
      className={`neural-root ${className}`}
      style={{ width, height }}
      aria-label={`Neural network with ${totalLayers} layers: ${layers.join(', ')} neurons`}
      role="img"
    >
      {/* SVG connection layer */}
      <svg className="neural-svg" aria-hidden="true">
        {svgLines.map((l) => (
          <line
            key={l.key}
            className={`neural-conn${l.active ? ' active' : ''}`}
            x1={l.x1} y1={l.y1}
            x2={l.x2} y2={l.y2}
          />
        ))}
      </svg>

      {/* Neuron columns */}
      <div className="neural-layers">
        {layers.map((count, li) => {
          const type = layerType(li, totalLayers);
          const label =
            li === 0 ? LAYER_LABELS[0] :
            li === totalLayers - 1 ? LAYER_LABELS[2] :
            `${LAYER_LABELS[1]} ${li}`;

          return (
            <div
              key={li}
              className="neural-col"
              ref={(el) => { colRefs.current[li] = el; }}
            >
              <span className="neural-col-label">{label}</span>
              {Array.from({ length: count }, (_, ni) => (
                <div key={ni} data-neuron="true">
                  <Neuron
                    type={type}
                    activation={activations?.[li]?.[ni]}
                    firing={fireLayer === li}
                    size={neuronSize}
                    ariaLabel={`Layer ${li + 1} neuron ${ni + 1}`}
                  />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
