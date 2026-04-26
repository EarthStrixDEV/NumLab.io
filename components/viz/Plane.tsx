'use client';

import { useCallback, useEffect, useRef } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PlaneProps {
  iHat: [number, number];
  jHat: [number, number];
  onChangeI?: (v: [number, number]) => void;
  onChangeJ?: (v: [number, number]) => void;
  /** Pixels per unit on the grid. Default 40. */
  gridSize?: number;
  /** Draw transformed unit grid overlay. Default false. */
  showTransformed?: boolean;
  /** SVG canvas size in px. Default 320. */
  size?: number;
  /** Draw the parallelogram spanned by iHat and jHat. Default false. */
  showParallelogram?: boolean;
  /** Show determinant sign label on the parallelogram. Default false. */
  showDeterminant?: boolean;
  /**
   * A sample point in the original space [x, y].
   * If provided: draw original point v (dashed) + transformed point Av (solid sage).
   */
  samplePoint?: [number, number];
  /** Show italic labels (î / ĵ) at arrow heads. Default true. */
  labels?: boolean;
  className?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function snap(v: number): number {
  return Math.round(v * 4) / 4;
}

function fmt(n: number): string {
  return n.toFixed(2).replace(/\.?0+$/, '') || '0';
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Plane({
  iHat,
  jHat,
  onChangeI,
  onChangeJ,
  gridSize = 40,
  showTransformed = false,
  size = 320,
  showParallelogram = false,
  showDeterminant = false,
  samplePoint,
  labels = true,
  className = '',
}: PlaneProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<'i' | 'j' | null>(null);

  const cx = size / 2;
  const cy = size / 2;

  // Unit → pixel
  function toPixel(vx: number, vy: number): [number, number] {
    return [cx + vx * gridSize, cy - vy * gridSize];
  }

  // Pixel → unit (clamped to ±5 units)
  function toUnit(px: number, py: number): [number, number] {
    const ux = snap((px - cx) / gridSize);
    const uy = snap((cy - py) / gridSize);
    const MAX = 5;
    return [
      Math.max(-MAX, Math.min(MAX, ux)),
      Math.max(-MAX, Math.min(MAX, uy)),
    ];
  }

  function getSVGPoint(e: MouseEvent | Touch): [number, number] {
    const rect = svgRef.current!.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }

  const onPointerMove = useCallback(
    (e: MouseEvent) => {
      if (!dragging.current) return;
      const [px, py] = getSVGPoint(e);
      const [ux, uy] = toUnit(px, py);
      if (dragging.current === 'i') onChangeI?.([ux, uy]);
      if (dragging.current === 'j') onChangeJ?.([ux, uy]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onChangeI, onChangeJ, gridSize, cx, cy]
  );

  const onPointerUp = useCallback(() => {
    dragging.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
    };
  }, [onPointerMove, onPointerUp]);

  // Touch support
  function handleTouchMove(e: React.TouchEvent) {
    if (!dragging.current) return;
    e.preventDefault();
    const touch = e.touches[0];
    const rect = svgRef.current!.getBoundingClientRect();
    const px = touch.clientX - rect.left;
    const py = touch.clientY - rect.top;
    const [ux, uy] = toUnit(px, py);
    if (dragging.current === 'i') onChangeI?.([ux, uy]);
    if (dragging.current === 'j') onChangeJ?.([ux, uy]);
  }

  // Grid lines
  const units = Math.floor(size / gridSize / 2) + 1;
  const gridLines: React.JSX.Element[] = [];
  for (let u = -units; u <= units; u++) {
    const px = cx + u * gridSize;
    const py = cy + u * gridSize;
    gridLines.push(
      <line key={`v${u}`} className="plane-grid-line" x1={px} y1={0} x2={px} y2={size} />,
      <line key={`h${u}`} className="plane-grid-line" x1={0} y1={py} x2={size} y2={py} />
    );
  }

  // Basis vector pixel coords
  const [ix, iy] = toPixel(iHat[0], iHat[1]);
  const [jx, jy] = toPixel(jHat[0], jHat[1]);

  // Determinant
  const det = iHat[0] * jHat[1] - iHat[1] * jHat[0];

  // Parallelogram: origin → î → î+ĵ → ĵ
  const [ox, oy] = [cx, cy];
  const [px4, py4] = toPixel(iHat[0] + jHat[0], iHat[1] + jHat[1]);
  const paraPoints = `${ox},${oy} ${ix},${iy} ${px4},${py4} ${jx},${jy}`;

  // Sample point: original v and transformed Av
  const sp = samplePoint;
  const spTransX = sp ? iHat[0] * sp[0] + jHat[0] * sp[1] : 0;
  const spTransY = sp ? iHat[1] * sp[0] + jHat[1] * sp[1] : 0;
  const [spOx, spOy] = sp ? toPixel(sp[0], sp[1]) : [0, 0];
  const [spTx, spTy] = sp ? toPixel(spTransX, spTransY) : [0, 0];

  // Transformed grid lines (4×4 grid in transformed space)
  const transformedLines: React.JSX.Element[] = [];
  if (showTransformed) {
    const GRID_N = 4;
    for (let t = -GRID_N; t <= GRID_N; t++) {
      const [sx, sy] = toPixel(t * jHat[0] - GRID_N * iHat[0], t * jHat[1] - GRID_N * iHat[1]);
      const [ex, ey] = toPixel(t * jHat[0] + GRID_N * iHat[0], t * jHat[1] + GRID_N * iHat[1]);
      transformedLines.push(
        <line key={`ti${t}`} className="plane-transformed-line vec-i" x1={sx} y1={sy} x2={ex} y2={ey} />
      );
      const [sx2, sy2] = toPixel(t * iHat[0] - GRID_N * jHat[0], t * iHat[1] - GRID_N * jHat[1]);
      const [ex2, ey2] = toPixel(t * iHat[0] + GRID_N * jHat[0], t * iHat[1] + GRID_N * jHat[1]);
      transformedLines.push(
        <line key={`tj${t}`} className="plane-transformed-line vec-j" x1={sx2} y1={sy2} x2={ex2} y2={ey2} />
      );
    }
  }

  // Label offsets — push slightly outward from the arrow tip
  function labelOffset(vx: number, vy: number, px: number, py: number): [number, number] {
    const len = Math.sqrt(vx * vx + vy * vy);
    if (len < 0.01) return [px + 10, py - 6];
    const nx = vx / len;
    const ny = vy / len;
    // In SVG coords, y is flipped
    return [px + nx * 14 + 2, py - ny * 14 - 2];
  }

  const [ilx, ily] = labelOffset(iHat[0], iHat[1], ix, iy);
  const [jlx, jly] = labelOffset(jHat[0], jHat[1], jx, jy);

  const isDraggable = !!(onChangeI || onChangeJ);

  return (
    <div
      className={`plane-root ${className}`}
      style={{ width: size, height: size }}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => { dragging.current = null; }}
    >
      <svg
        ref={svgRef}
        className="plane-svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label="2D coordinate plane with basis vectors"
        role="img"
      >
        <defs>
          <marker id="arrow-i" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--peach)" />
          </marker>
          <marker id="arrow-j" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sky)" />
          </marker>
          <marker id="arrow-sage" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="var(--sage)" />
          </marker>
        </defs>

        {/* Grid */}
        <g aria-hidden="true">{gridLines}</g>

        {/* Transformed overlay */}
        {showTransformed && <g aria-hidden="true">{transformedLines}</g>}

        {/* Parallelogram */}
        {showParallelogram && (
          <polygon
            className={`plane-parallelogram${det < 0 ? ' flipped' : det === 0 ? ' singular' : ''}`}
            points={paraPoints}
            aria-hidden="true"
          />
        )}

        {/* Axes */}
        <line className="plane-axis" x1={0} y1={cy} x2={size} y2={cy} aria-hidden="true" />
        <line className="plane-axis" x1={cx} y1={0} x2={cx} y2={size} aria-hidden="true" />

        {/* Origin */}
        <circle className="plane-origin" cx={cx} cy={cy} r={3} aria-hidden="true" />

        {/* Sample point — original (dashed line + ghost dot) */}
        {sp && (
          <g aria-label={`original vector v = (${sp[0]}, ${sp[1]})`}>
            <line
              className="plane-sample-orig"
              x1={cx} y1={cy}
              x2={spOx} y2={spOy}
            />
            <circle
              className="plane-sample-dot-orig"
              cx={spOx}
              cy={spOy}
              r={4}
            />
            <text
              className="plane-sample-label-orig"
              x={spOx + 7}
              y={spOy - 5}
              aria-hidden="true"
            >
              v
            </text>
          </g>
        )}

        {/* Sample point — transformed (solid sage line + dot) */}
        {sp && (
          <g aria-label={`transformed vector Av = (${fmt(spTransX)}, ${fmt(spTransY)})`}>
            <line
              className="plane-sample-trans"
              x1={cx} y1={cy}
              x2={spTx} y2={spTy}
              markerEnd="url(#arrow-sage)"
            />
            <circle
              className="plane-sample-dot-trans"
              cx={spTx}
              cy={spTy}
              r={4}
            />
            <text
              className="plane-sample-label-trans"
              x={spTx + 7}
              y={spTy - 5}
              aria-hidden="true"
            >
              {"v'"}
            </text>
          </g>
        )}

        {/* î vector */}
        <line
          className="plane-vector vec-i"
          x1={cx} y1={cy}
          x2={ix} y2={iy}
          markerEnd="url(#arrow-i)"
          aria-label={`i-hat vector: [${fmt(iHat[0])}, ${fmt(iHat[1])}]`}
        />

        {/* ĵ vector */}
        <line
          className="plane-vector vec-j"
          x1={cx} y1={cy}
          x2={jx} y2={jy}
          markerEnd="url(#arrow-j)"
          aria-label={`j-hat vector: [${fmt(jHat[0])}, ${fmt(jHat[1])}]`}
        />

        {/* Labels at arrow heads */}
        {labels && (
          <>
            <text
              className="plane-legend vec-i"
              x={ilx}
              y={ily}
              aria-hidden="true"
            >
              {'î'}
            </text>
            <text
              className="plane-legend vec-j"
              x={jlx}
              y={jly}
              aria-hidden="true"
            >
              {'ĵ'}
            </text>
          </>
        )}

        {/* Coord readouts */}
        <text className="plane-coord" x={ix + 8} y={iy + 14} aria-hidden="true">
          [{fmt(iHat[0])}, {fmt(iHat[1])}]
        </text>
        <text className="plane-coord" x={jx + 8} y={jy + 14} aria-hidden="true">
          [{fmt(jHat[0])}, {fmt(jHat[1])}]
        </text>

        {/* Determinant sign label on parallelogram */}
        {showDeterminant && showParallelogram && Math.abs(det) > 0.01 && (
          <text
            className={`plane-det-label${det < 0 ? ' flipped' : ''}`}
            x={(ox + ix + px4 + jx) / 4}
            y={(oy + iy + py4 + jy) / 4}
            textAnchor="middle"
            dominantBaseline="middle"
            aria-hidden="true"
          >
            {det < 0 ? '−' : '+'}{Math.abs(det).toFixed(2)}
          </text>
        )}

        {/* Draggable handles */}
        {isDraggable && (
          <>
            <circle
              className="plane-handle handle-i"
              cx={ix}
              cy={iy}
              r={5}
              aria-label={`i-hat handle at [${fmt(iHat[0])}, ${fmt(iHat[1])}]. Drag to reposition.`}
              role="slider"
              tabIndex={onChangeI ? 0 : undefined}
              onMouseDown={(e) => {
                if (!onChangeI) return;
                e.preventDefault();
                dragging.current = 'i';
              }}
              onKeyDown={(e) => {
                if (!onChangeI) return;
                const step = e.shiftKey ? 0.25 : 1;
                if (e.key === 'ArrowRight') onChangeI([iHat[0] + step, iHat[1]]);
                if (e.key === 'ArrowLeft')  onChangeI([iHat[0] - step, iHat[1]]);
                if (e.key === 'ArrowUp')    onChangeI([iHat[0], iHat[1] + step]);
                if (e.key === 'ArrowDown')  onChangeI([iHat[0], iHat[1] - step]);
              }}
            />
            <circle
              className="plane-handle handle-j"
              cx={jx}
              cy={jy}
              r={5}
              aria-label={`j-hat handle at [${fmt(jHat[0])}, ${fmt(jHat[1])}]. Drag to reposition.`}
              role="slider"
              tabIndex={onChangeJ ? 0 : undefined}
              onMouseDown={(e) => {
                if (!onChangeJ) return;
                e.preventDefault();
                dragging.current = 'j';
              }}
              onKeyDown={(e) => {
                if (!onChangeJ) return;
                const step = e.shiftKey ? 0.25 : 1;
                if (e.key === 'ArrowRight') onChangeJ([jHat[0] + step, jHat[1]]);
                if (e.key === 'ArrowLeft')  onChangeJ([jHat[0] - step, jHat[1]]);
                if (e.key === 'ArrowUp')    onChangeJ([jHat[0], jHat[1] + step]);
                if (e.key === 'ArrowDown')  onChangeJ([jHat[0], jHat[1] - step]);
              }}
            />
          </>
        )}
      </svg>
    </div>
  );
}
