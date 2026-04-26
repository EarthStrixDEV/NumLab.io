'use client';

import { useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ImageGridProps {
  /** 2D array of pixel values 0..255 (grayscale) */
  pixels: number[][];
  /** Cell size in px. Default: auto-fit to width */
  cellSize?: number;
  /** Max display width */
  maxWidth?: number;
  /** Show kernel overlay at this position */
  kernelOverlay?: { x: number; y: number; size: number };
  /** Highlight the output pixel */
  highlightOutput?: { x: number; y: number };
  /** Color map: 'gray' | 'hot' */
  colorMap?: 'gray' | 'hot';
  onCellClick?: (row: number, col: number) => void;
  ariaLabel?: string;
  showGrid?: boolean;
}

// ─── Color helpers ────────────────────────────────────────────────────────────

function grayColor(v: number): string {
  // v is 0..255; clamp
  const c = Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c},${c},${c})`;
}

function hotColor(v: number): string {
  // v is 0..255; map to warm gradient
  const t = Math.max(0, Math.min(1, v / 255));
  // Interpolate sky-bg → peach → warm-red
  if (t < 0.5) {
    const u = t * 2;
    const r = Math.round(234 + (232 - 234) * u);
    const g = Math.round(244 + (168 - 244) * u);
    const b = Math.round(251 + (136 - 251) * u);
    return `rgb(${r},${g},${b})`;
  } else {
    const u = (t - 0.5) * 2;
    const r = Math.round(232 + (196 - 232) * u);
    const g = Math.round(168 + (100 - 168) * u);
    const b = Math.round(136 + (100 - 136) * u);
    return `rgb(${r},${g},${b})`;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ImageGrid({
  pixels,
  cellSize,
  maxWidth = 320,
  kernelOverlay,
  highlightOutput,
  colorMap = 'gray',
  onCellClick,
  ariaLabel = 'Image grid',
  showGrid = true,
}: ImageGridProps) {
  const [hovered, setHovered] = useState<{ r: number; c: number } | null>(null);

  const rows = pixels.length;
  const cols = pixels[0]?.length ?? 0;

  // Auto cellSize if not provided
  const CELL = cellSize ?? Math.max(4, Math.floor(maxWidth / Math.max(cols, 1)));

  const svgW = cols * CELL;
  const svgH = rows * CELL;

  const colorFn = colorMap === 'hot' ? hotColor : grayColor;

  // Kernel overlay bounds
  let kx0 = -1, ky0 = -1, kx1 = -1, ky1 = -1;
  if (kernelOverlay) {
    const half = Math.floor(kernelOverlay.size / 2);
    kx0 = kernelOverlay.x - half;
    ky0 = kernelOverlay.y - half;
    kx1 = kernelOverlay.x + half;
    ky1 = kernelOverlay.y + half;
  }

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      role="img"
      aria-label={ariaLabel}
      className="image-grid-svg"
      style={{ display: 'block', maxWidth: '100%' }}
    >
      {/* Pixel cells */}
      {pixels.map((row, ri) =>
        row.map((val, ci) => {
          const px = ci * CELL;
          const py = ri * CELL;
          const inKernel =
            kernelOverlay !== undefined &&
            ri >= ky0 && ri <= ky1 && ci >= kx0 && ci <= kx1;
          const isHovered = hovered?.r === ri && hovered?.c === ci;

          return (
            <g key={`${ri}-${ci}`}>
              <rect
                x={px}
                y={py}
                width={CELL}
                height={CELL}
                fill={colorFn(val)}
                aria-label={`Pixel (${ri},${ci}): ${val}`}
                style={{ cursor: onCellClick ? 'pointer' : 'default' }}
                onClick={() => onCellClick?.(ri, ci)}
                onMouseEnter={() => setHovered({ r: ri, c: ci })}
                onMouseLeave={() => setHovered(null)}
              />
              {/* Kernel overlay highlight */}
              {inKernel && (
                <rect
                  x={px}
                  y={py}
                  width={CELL}
                  height={CELL}
                  fill="var(--gold)"
                  fillOpacity={0.35}
                  stroke="var(--gold)"
                  strokeWidth={1}
                  aria-hidden="true"
                />
              )}
              {/* Hover value tooltip for larger cells */}
              {isHovered && CELL >= 16 && (
                <text
                  x={px + CELL / 2}
                  y={py + CELL / 2 + 4}
                  textAnchor="middle"
                  fontSize={Math.min(10, CELL * 0.5)}
                  fill={val > 128 ? '#1c1c1a' : '#fafaf7'}
                  fontFamily="var(--font-jetbrains, 'JetBrains Mono', monospace)"
                  aria-hidden="true"
                >
                  {Math.round(val)}
                </text>
              )}
            </g>
          );
        })
      )}

      {/* Grid lines */}
      {showGrid && CELL >= 8 && (
        <g aria-hidden="true" stroke="rgba(255,255,255,0.3)" strokeWidth={0.5}>
          {Array.from({ length: cols + 1 }, (_, i) => (
            <line key={`v${i}`} x1={i * CELL} y1={0} x2={i * CELL} y2={svgH} />
          ))}
          {Array.from({ length: rows + 1 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * CELL} x2={svgW} y2={i * CELL} />
          ))}
        </g>
      )}

      {/* Output highlight */}
      {highlightOutput && (
        <rect
          x={highlightOutput.x * CELL}
          y={highlightOutput.y * CELL}
          width={CELL}
          height={CELL}
          fill="none"
          stroke="var(--sage)"
          strokeWidth={2}
          aria-label={`Current output pixel at (${highlightOutput.y}, ${highlightOutput.x})`}
        />
      )}

      {/* Kernel border (outer glow) */}
      {kernelOverlay && (
        <rect
          x={kx0 * CELL}
          y={ky0 * CELL}
          width={(kx1 - kx0 + 1) * CELL}
          height={(ky1 - ky0 + 1) * CELL}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={2}
          rx={2}
          aria-label={`Kernel position at (${kernelOverlay.y}, ${kernelOverlay.x})`}
        />
      )}
    </svg>
  );
}
