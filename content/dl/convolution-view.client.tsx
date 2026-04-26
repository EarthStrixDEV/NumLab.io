'use client';

import { useCallback } from 'react';
import ImageGrid from '@numlab/viz/ImageGrid';
import type { ConvolutionState, ConvolutionResult, KernelPreset, ImagePreset } from './convolution.playground';
import { KERNEL_PRESETS } from './convolution.playground';

// ─── Kernel editor (3×3) ──────────────────────────────────────────────────────

function KernelEditor({
  kernel,
  onChange,
}: {
  kernel: number[][];
  onChange: (k: number[][]) => void;
}) {
  return (
    <div className="conv-kernel-editor" aria-label="3×3 kernel editor">
      {kernel.map((row, ri) =>
        row.map((val, ci) => (
          <input
            key={`${ri}-${ci}`}
            type="number"
            className="conv-kernel-cell"
            value={val}
            step={0.01}
            aria-label={`Kernel row ${ri + 1} col ${ci + 1}: ${val}`}
            onChange={(e) => {
              const next = kernel.map((r, r2) =>
                r.map((v, c2) => (r2 === ri && c2 === ci ? Number(e.target.value) : v))
              );
              onChange(next);
            }}
          />
        ))
      )}
    </div>
  );
}

// ─── Patch breakdown ──────────────────────────────────────────────────────────

function PatchBreakdown({
  patchValues,
  kernel,
}: {
  patchValues: number[][];
  kernel: number[][];
}) {
  const total = patchValues.flat().reduce((a, b) => a + b, 0);

  return (
    <div className="conv-patch-breakdown" aria-label="Convolution breakdown at kernel position">
      <div className="activation-section-label">patch × kernel at cursor</div>
      <div className="conv-patch-grid">
        {patchValues.map((row, ri) =>
          row.map((val, ci) => (
            <div
              key={`${ri}-${ci}`}
              className="conv-patch-cell"
              aria-label={`kernel[${ri}][${ci}]=${kernel[ri][ci].toFixed(2)} × pixel=${
                (val / (kernel[ri][ci] || 1)).toFixed(0)
              } = ${val.toFixed(1)}`}
            >
              <span className="conv-patch-val">{val.toFixed(1)}</span>
            </div>
          ))
        )}
      </div>
      <div className="stat-row" style={{ marginTop: 8 }}>
        <span className="stat-label">sum (output pixel)</span>
        <span className="stat-val">{Math.max(0, Math.min(255, total)).toFixed(1)}</span>
      </div>
    </div>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

interface ConvolutionViewProps {
  state: ConvolutionState;
  result: ConvolutionResult;
  setState: (s: ConvolutionState | ((p: ConvolutionState) => ConvolutionState)) => void;
}

const KERNEL_PRESET_OPTS: { key: KernelPreset; label: string }[] = [
  { key: 'edge',    label: 'edge detect' },
  { key: 'blur',    label: 'blur' },
  { key: 'sharpen', label: 'sharpen' },
  { key: 'emboss',  label: 'emboss' },
  { key: 'custom',  label: 'custom' },
];

const IMAGE_PRESET_OPTS: { key: ImagePreset; label: string }[] = [
  { key: 'edge-pattern',  label: 'vertical edge' },
  { key: 'checkerboard',  label: 'checkerboard' },
  { key: 'gradient',      label: 'gradient' },
];

export function ConvolutionView({ state, result, setState }: ConvolutionViewProps) {
  const activeKernel = state.kernelPreset === 'custom'
    ? state.kernel
    : KERNEL_PRESETS[state.kernelPreset];

  const handleKernelChange = useCallback((newKernel: number[][]) => {
    setState((p) => ({ ...p, kernel: newKernel, kernelPreset: 'custom' }));
  }, [setState]);

  // Handle clicking on the input grid to move the kernel
  const handleInputClick = useCallback((row: number, col: number) => {
    setState((p) => ({ ...p, kx: col, ky: row }));
  }, [setState]);

  const CELL = 18; // 16×16 image at 18px per cell = 288px

  return (
    <div className="conv-layout">
      {/* Center: images side by side */}
      <div className="conv-plot-zone">
        <div className="conv-images">
          {/* Input image */}
          <div className="conv-image-wrap">
            <div className="zone-label">
              <span className="zone-dot sky" />
              input image
            </div>
            <ImageGrid
              pixels={result.inputPixels}
              cellSize={CELL}
              kernelOverlay={{ x: state.kx, y: state.ky, size: 3 }}
              highlightOutput={{ x: state.kx, y: state.ky }}
              colorMap="gray"
              onCellClick={handleInputClick}
              ariaLabel="Input image — click to move kernel position"
              showGrid
            />
          </div>

          {/* Arrow */}
          <div className="conv-arrow" aria-hidden="true">
            <svg width={32} height={32} viewBox="0 0 32 32">
              <line x1={4} y1={16} x2={26} y2={16}
                stroke="var(--border-strong)" strokeWidth={2} />
              <path d="M22 10 L28 16 L22 22"
                fill="none" stroke="var(--border-strong)" strokeWidth={2}
                strokeLinejoin="round" />
            </svg>
          </div>

          {/* Output image */}
          <div className="conv-image-wrap">
            <div className="zone-label">
              <span className="zone-dot sage" />
              output (after {state.kernelPreset})
            </div>
            <ImageGrid
              pixels={result.outputPixels}
              cellSize={CELL}
              highlightOutput={{ x: state.kx, y: state.ky }}
              colorMap="gray"
              ariaLabel="Output image after convolution"
              showGrid
            />
          </div>
        </div>

        {/* Patch breakdown */}
        <PatchBreakdown patchValues={result.patchValues} kernel={activeKernel} />
      </div>

      {/* Right: controls */}
      <div className="conv-controls-zone">
        <div className="zone-label">
          <span className="zone-dot lilac" />
          input · kernel &amp; image
        </div>

        {/* Kernel preset */}
        <div className="activation-section">
          <label className="activation-section-label">kernel preset</label>
          <div className="activation-chips" role="group" aria-label="kernel preset">
            {KERNEL_PRESET_OPTS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.kernelPreset === key ? ' active' : ''}`}
                onClick={() => setState((p) => ({
                  ...p,
                  kernelPreset: key,
                  kernel: key === 'custom' ? p.kernel : KERNEL_PRESETS[key],
                }))}
                aria-pressed={state.kernelPreset === key}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Kernel editor */}
        <div className="activation-section">
          <label className="activation-section-label">kernel values (3×3)</label>
          <KernelEditor kernel={activeKernel} onChange={handleKernelChange} />
        </div>

        {/* Image preset */}
        <div className="activation-section">
          <label className="activation-section-label">image preset</label>
          <div className="activation-chips" role="group" aria-label="image preset">
            {IMAGE_PRESET_OPTS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`gd-chip${state.imagePreset === key ? ' active' : ''}`}
                onClick={() => setState((p) => ({ ...p, imagePreset: key }))}
                aria-pressed={state.imagePreset === key}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Kernel position */}
        <div className="activation-section">
          <label className="activation-section-label">
            kernel position
          </label>
          <div className="activation-readout">
            <div className="stat-row">
              <span className="stat-label">x (col)</span>
              <span className="stat-val">{state.kx}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">y (row)</span>
              <span className="stat-val">{state.ky}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">output value</span>
              <span className="stat-val">
                {Math.max(0, Math.min(255, result.currentValue)).toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
