// ThumbPlane — static coordinate plane with 2 basis vectors for card thumbnails
import React from 'react';

interface ThumbPlaneProps {
  /** î basis vector in unit coords. Default [1, 0] */
  iHat?: [number, number];
  /** ĵ basis vector in unit coords. Default [0, 1] */
  jHat?: [number, number];
  /** px per unit. Default 18 (fits nicely in 100×64 thumb) */
  gridSize?: number;
}

export default function ThumbPlane({
  iHat = [1, 0],
  jHat = [0, 1],
  gridSize = 18,
}: ThumbPlaneProps) {
  const W = 100;
  const H = 64;
  const cx = W / 2;
  const cy = H / 2;

  function toPixel(vx: number, vy: number): [number, number] {
    return [cx + vx * gridSize, cy - vy * gridSize];
  }

  const [ix, iy] = toPixel(iHat[0], iHat[1]);
  const [jx, jy] = toPixel(jHat[0], jHat[1]);

  // Grid lines: ±2 units
  const gridLines: React.JSX.Element[] = [];
  for (let u = -3; u <= 3; u++) {
    const px = cx + u * gridSize;
    const py = cy + u * gridSize;
    gridLines.push(
      <line key={`v${u}`} x1={px} y1={0} x2={px} y2={H} stroke="var(--border)" strokeWidth={0.5} strokeDasharray="2 3" />,
      <line key={`h${u}`} x1={0} y1={py} x2={W} y2={py} stroke="var(--border)" strokeWidth={0.5} strokeDasharray="2 3" />
    );
  }

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <marker id="thumb-arrow-i" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
          <path d="M0,0 L5,2.5 L0,5 Z" fill="var(--peach)" />
        </marker>
        <marker id="thumb-arrow-j" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
          <path d="M0,0 L5,2.5 L0,5 Z" fill="var(--sky)" />
        </marker>
      </defs>

      {/* Grid */}
      {gridLines}

      {/* Axes */}
      <line x1={0} y1={cy} x2={W} y2={cy} stroke="var(--border-strong)" strokeWidth={1} />
      <line x1={cx} y1={0} x2={cx} y2={H} stroke="var(--border-strong)" strokeWidth={1} />

      {/* Origin */}
      <circle cx={cx} cy={cy} r={2} fill="var(--border-strong)" />

      {/* î vector */}
      <line
        x1={cx} y1={cy} x2={ix} y2={iy}
        stroke="var(--peach)" strokeWidth={2}
        markerEnd="url(#thumb-arrow-i)"
      />

      {/* ĵ vector */}
      <line
        x1={cx} y1={cy} x2={jx} y2={jy}
        stroke="var(--sky)" strokeWidth={2}
        markerEnd="url(#thumb-arrow-j)"
      />
    </svg>
  );
}
